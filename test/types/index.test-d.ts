import b2CloudStorage = require('../../index.js');

// Curried so `Actual` is inferred from a real value while `Expected` is written out.
function expectType<Expected>() {
	type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
	return function<Actual>(value: Actual, proof: Equal<Actual, Expected>): [Actual, boolean] {
		return [value, proof];
	};
}

const auth = { accountId: 'id', applicationKey: 'key' };

// constructor
const b2 = new b2CloudStorage({ auth });
new b2CloudStorage({ auth, maxSmallFileSize: 200_000_000, maxCopyWorkers: 8, defaultUploadConcurrency: 2 });
// @ts-expect-error auth is required
new b2CloudStorage({});
// @ts-expect-error options are required
new b2CloudStorage();
// @ts-expect-error auth needs an applicationKey
new b2CloudStorage({ auth: { accountId: 'id' } });

expectType<b2CloudStorage.AuthorizeAccountResponse | undefined>()(b2.authData, true);

// callbacks receive typed results
b2.authorize(function(err, results) {
	if (err) {
		return;
	}
	expectType<number>()(results.recommendedPartSize, true);
	expectType<b2CloudStorage.Capability[]>()(results.allowed.capabilities, true);
});
// @ts-expect-error authorize calls its callback unconditionally
b2.authorize();

b2.getFileInfo('fileId', (err, file, response) => {
	expectType<Error | null>()(err, true);
	expectType<b2CloudStorage.B2File>()(file, true);
	expectType<import('node:http').IncomingMessage | undefined>()(response, true);
});

// listBuckets and listKeys accept the callback alone
b2.listBuckets((err, results) => {
	expectType<b2CloudStorage.Bucket[]>()(results.buckets, true);
});
b2.listBuckets({ bucketTypes: ['all'] }, () => {});
// @ts-expect-error listBuckets dereferences data, so it needs a callback or data
b2.listBuckets();
b2.listKeys(() => {});
b2.listKeys({ maxKeyCount: 10 }, (err, results) => {
	expectType<string | null>()(results.nextApplicationKeyId, true);
});

// deleteBucket accepts a bucketId string
b2.deleteBucket('bucketId', () => {});
b2.deleteBucket({ bucketId: 'bucketId' }, () => {});

// list results include folders, which narrow on action
b2.listFileNames({ bucketId: 'bucketId', delimiter: '/' }, (err, results) => {
	for (const entry of results.files) {
		if (entry.action === 'folder') {
			expectType<null>()(entry.fileId, true);
		} else {
			expectType<string>()(entry.fileId, true);
		}
	}
});

// createKey is the only response with the key secret
b2.createKey({ capabilities: ['listFiles', 'readFiles'], keyName: 'reader' }, (err, key) => {
	expectType<string>()(key.applicationKey, true);
});
b2.deleteKey('keyId', (err, key) => {
	// @ts-expect-error deleted keys do not include the secret
	expectType<string>()(key.applicationKey, true);
});
// @ts-expect-error capabilities are a known set
b2.createKey({ capabilities: ['readEverything'], keyName: 'nope' }, () => {});

// @ts-expect-error new buckets can only be allPublic or allPrivate
b2.createBucket({ bucketName: 'bucket', bucketType: 'snapshot' }, () => {});

b2.copyFilePart({ sourceFileId: 'a', largeFileId: 'b', partNumber: 1, range: 'bytes=0-99' }, (err, part) => {
	expectType<number>()(part.partNumber, true);
});

// uploadFile
const upload = b2.uploadFile('/tmp/file.zip', {
	bucketId: 'bucketId',
	fileName: 'file.zip',
	contentType: 'application/zip',
	hash: false,
	info: { src_last_modified_millis: 1 },
	onUploadProgress(progress) {
		expectType<b2CloudStorage.UploadProgress>()(progress, true);
	},
	onFileId(fileId) {
		expectType<string>()(fileId, true);
	},
});
// the handle is missing when the client is not authorized or partSize is too small
// @ts-expect-error upload may be undefined
upload.cancel();
upload?.cancel();
if (upload) {
	expectType<b2CloudStorage.UploadProgress | undefined>()(upload.progress(), true);
}

// the callback is optional for uploadFile only
b2.uploadFile('/tmp/file.zip', { bucketId: 'b', fileName: 'f', contentType: 'b2/x-auto' }, (err, file) => {
	expectType<b2CloudStorage.B2File>()(file, true);
});
// @ts-expect-error contentType is required
b2.uploadFile('/tmp/file.zip', { bucketId: 'b', fileName: 'f' });
// @ts-expect-error testMode only accepts B2's test modes
b2.uploadFile('/tmp/file.zip', { bucketId: 'b', fileName: 'f', contentType: 'text/plain', testMode: 'fail_everything' });
// @ts-expect-error hash can only be disabled with false
b2.uploadFile('/tmp/file.zip', { bucketId: 'b', fileName: 'f', contentType: 'text/plain', hash: true });

// copyFile
const copy = b2.copyFile({
	sourceFileId: 'source',
	fileName: 'copy.zip',
	metadataDirective: 'REPLACE',
	contentType: 'application/zip',
	onUploadProgress(progress) {
		expectType<number>()(progress.bytesCopied, true);
	},
}, (err, file) => {
	expectType<b2CloudStorage.B2File>()(file, true);
});
copy?.cancel();
// @ts-expect-error copyFile calls its callback unconditionally
b2.copyFile({ sourceFileId: 'source', fileName: 'copy.zip' });

// downloads return the raw body
b2.downloadFileByName({ bucket: 'bucket', fileName: 'file.txt', Range: 'bytes=0-9' }, (err, body) => {
	expectType<unknown>()(body, true);
});

// request is generic over the response body
b2.request<{ ok: boolean; }>({ url: 'b2_custom', method: 'POST', json: {} }, (err, body) => {
	expectType<boolean>()(body.ok, true);
});

// static helpers
expectType<string>()(b2CloudStorage.getUrlEncodedFileName('folder/my file.txt'), true);
const { chunks } = b2CloudStorage.buildLargeUploadChunks({ size: 1_000_000, partSize: 100000, uploadedParts: { 1: 100000 } });
expectType<b2CloudStorage.LargeUploadChunk[]>()(chunks, true);
