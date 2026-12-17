import type { IncomingMessage } from 'node:http';

export = b2CloudStorage;

/**
 * Backblaze B2 Cloud Storage class to handle stream-based uploads and all other API methods.
 *
 * Response types describe the B2 native API `v2`, which is this client's default `version`.
 */
declare class b2CloudStorage {
	/**
	 * Helper method: Properly URL encode filenames to prevent B2 throwing errors with spaces, etc.
	 * @param fileName File name for upload
	 * @returns A safe and URL encoded file name for upload
	 */
	static getUrlEncodedFileName(fileName: string): string;

	/**
	 * Helper method: Computes an array of upload chunks with inclusive byte ranges for a large file upload.
	 * Automatically increases part size if the file would exceed B2's 10,000-part limit.
	 * Supports resume by accepting previously-uploaded part sizes and adjusting chunk boundaries accordingly.
	 * @throws {b2CloudStorage.LargeUploadChunkError} When the inputs or the computed chunks are invalid
	 */
	static buildLargeUploadChunks(data: b2CloudStorage.BuildLargeUploadChunksOptions): b2CloudStorage.LargeUploadChunks;

	auth: b2CloudStorage.Auth;
	/** API URL used for requests. Replaced with the `apiUrl` from `authorize()`. */
	url: string;
	version: string;
	maxSmallFileSize: number;
	maxSmallCopyFileSize: number;
	maxCopyWorkers: number;
	maxPartAttempts: number;
	maxTotalErrors: number;
	maxReauthAttempts: number;
	defaultUploadConcurrency: number;
	/** Set by `authorize()`. */
	authData: b2CloudStorage.AuthorizeAccountResponse | undefined;
	/** Set by `authorize()`. */
	downloadUrl: string | undefined;

	/**
	 * Creates new instance of the b2CloudStorage class.
	 * @throws {Error} When `auth` is incomplete or a size or concurrency option is out of range
	 */
	constructor(options: b2CloudStorage.Options);

	/**
	 * `b2_authorize_account` method, required before calling any B2 API routes.
	 */
	authorize(callback: b2CloudStorage.ApiCallback<b2CloudStorage.AuthorizeAccountResponse>): void;

	/**
	 * Upload file with `b2_upload_file` or as several parts of a large file upload.
	 * This method also will get the filesize & sha1 hash of the entire file (unless `data.hash` is already provided or set to `false`).
	 *
	 * `data` is mutated during the upload.
	 * @param filename Path to filename to for upload.
	 * @returns Helper methods to cancel the upload or inspect it, or `undefined` when the client is not authorized or `partSize` is under 5MB.
	 */
	uploadFile(filename: string, data: b2CloudStorage.UploadFileOptions, callback?: b2CloudStorage.TaskCallback<b2CloudStorage.B2File>): b2CloudStorage.UploadHandle | undefined;

	/**
	 * `b2_list_parts` Lists the parts that have been uploaded for a large file that has not been finished yet.
	 */
	listParts(data: b2CloudStorage.ListPartsOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListPartsResponse>): void;

	/**
	 * `b2_list_unfinished_large_files` Lists information about large file uploads that have been started, but have not been finished or canceled.
	 */
	listUnfinishedLargeFiles(data: b2CloudStorage.ListUnfinishedLargeFilesOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListUnfinishedLargeFilesResponse>): void;

	/**
	 * `b2_cancel_large_file` Cancels the upload of a large file, and deletes all of the parts that have been uploaded.
	 */
	cancelLargeFile(data: b2CloudStorage.CancelLargeFileOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.CancelLargeFileResponse>): void;

	/**
	 * `b2_get_file_info` Gets information about one file stored in B2.
	 * @param fileId The ID of the file, as returned by `b2_upload_file`, `b2_hide_file`, `b2_list_file_names`, or `b2_list_file_versions`.
	 */
	getFileInfo(fileId: string, callback: b2CloudStorage.ApiCallback<b2CloudStorage.B2File>): void;

	/**
	 * `b2_list_buckets` Lists buckets associated with an account, in alphabetical order by bucket name.
	 */
	listBuckets(callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListBucketsResponse>): void;
	listBuckets(data: b2CloudStorage.ListBucketsOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListBucketsResponse>): void;

	/**
	 * `b2_copy_part` Copies from an existing B2 file, storing it as a part of a large file which has already been started with `b2_start_large_file`.
	 */
	copyFilePart(data: b2CloudStorage.CopyFilePartOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.Part>): void;

	/**
	 * Copies a any size file using either `b2_copy_file` or `b2_copy_part` method automatically.
	 *
	 * `data` is mutated during the copy.
	 * @returns Helper methods to cancel the copy or inspect it, or `undefined` when the client is not authorized.
	 */
	copyFile(data: b2CloudStorage.CopyFileOptions, callback: b2CloudStorage.TaskCallback<b2CloudStorage.B2File>): b2CloudStorage.CopyHandle | undefined;

	/**
	 * `b2_create_bucket` Creates a new bucket. A bucket belongs to the account used to create it.
	 */
	createBucket(data: b2CloudStorage.CreateBucketOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.Bucket>): void;

	/**
	 * `b2_update_bucket` Update an existing bucket.
	 */
	updateBucket(data: b2CloudStorage.UpdateBucketOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.Bucket>): void;

	/**
	 * `b2_delete_bucket` Deletes the bucket specified. Only buckets that contain no version of any files can be deleted.
	 * @param data Message Body Parameters. If a string is provided it will be treated as the `bucketId`.
	 */
	deleteBucket(data: string | b2CloudStorage.DeleteBucketOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.Bucket>): void;

	/**
	 * `b2_list_file_names` Lists the names of all files in a bucket, starting at a given name.
	 */
	listFileNames(data: b2CloudStorage.ListFileNamesOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListFileNamesResponse>): void;

	/**
	 * `b2_list_file_versions` Lists all of the versions of all of the files contained in one bucket, in alphabetical order by file name, and by reverse of date/time uploaded for versions of files with the same name.
	 */
	listFileVersions(data: b2CloudStorage.ListFileVersionsOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListFileVersionsResponse>): void;

	/**
	 * `b2_list_keys` Lists application keys associated with an account.
	 */
	listKeys(callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListKeysResponse>): void;
	listKeys(data: b2CloudStorage.ListKeysOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ListKeysResponse>): void;

	/**
	 * `b2_create_key` Creates a new application key.
	 */
	createKey(data: b2CloudStorage.CreateKeyOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.NewApplicationKey>): void;

	/**
	 * `b2_delete_key` Deletes the application key specified.
	 * @param applicationKeyId The key to delete.
	 */
	deleteKey(applicationKeyId: string, callback: b2CloudStorage.ApiCallback<b2CloudStorage.ApplicationKey>): void;

	/**
	 * `b2_delete_file_version` Deletes one version of a file from B2.
	 */
	deleteFileVersion(data: b2CloudStorage.DeleteFileVersionOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.DeleteFileVersionResponse>): void;

	/**
	 * `b2_download_file_by_id` Downloads one file from B2.
	 *
	 * The body is decoded as a UTF-8 string, or parsed when B2 serves it as `application/json`.
	 */
	downloadFileById(data: b2CloudStorage.DownloadFileByIdOptions, callback: b2CloudStorage.ApiCallback<unknown>): void;

	/**
	 * `b2_download_file_by_name` Downloads one file by providing the name of the bucket and the name of the file.
	 *
	 * The body is decoded as a UTF-8 string, or parsed when B2 serves it as `application/json`.
	 */
	downloadFileByName(data: b2CloudStorage.DownloadFileByNameOptions, callback: b2CloudStorage.ApiCallback<unknown>): void;

	/**
	 * `b2_get_download_authorization` Used to generate an authorization token that can be used to download files with the specified prefix (and other optional headers) from a private B2 bucket.
	 */
	getDownloadAuthorization(data: b2CloudStorage.GetDownloadAuthorizationOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.DownloadAuthorization>): void;

	/**
	 * `b2_hide_file` Hides a file so that downloading by name will not find the file, but previous versions of the file are still stored.
	 */
	hideFile(data: b2CloudStorage.HideFileOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.B2File>): void;

	/**
	 * Helper method: Request wrapper used to call Backblaze B2 API. All class methods consume this method internally.
	 */
	request<T = unknown>(data: b2CloudStorage.RequestOptions, callback: b2CloudStorage.ApiCallback<T>): void;

	/**
	 * Helper function for `b2_copy_file` Creates a new file by copying from an existing file. Limited to 5GB.
	 */
	copySmallFile(data: b2CloudStorage.CopySmallFileOptions, callback: b2CloudStorage.ApiCallback<b2CloudStorage.B2File>): { cancel(): void; };

	/**
	 * Helper function for `b2_copy_part` Creates a new large file by copying from an existing file in parallel parts.
	 * @returns Helper methods to cancel the copy or inspect it, or `undefined` when the client is not authorized.
	 */
	copyLargeFile(data: b2CloudStorage.CopyLargeFileOptions, callback: b2CloudStorage.TaskCallback<b2CloudStorage.B2File>): b2CloudStorage.LargeCopyHandle | undefined;
}

declare namespace b2CloudStorage {
	// Callbacks

	/**
	 * Callback for a single B2 API request.
	 *
	 * On error, `result` holds the raw response body when B2 sent one (usually a {@link B2ErrorResponse}), and is not a `T`.
	 */
	type ApiCallback<T> = (err: Error | null, result: T, response?: IncomingMessage) => void;

	/**
	 * Callback for a multi-request operation such as `uploadFile` or `copyFile`. `result` is `undefined` on error.
	 */
	type TaskCallback<T> = (err: Error | null, result: T) => void;

	/** The JSON body B2 sends with a failed request. */
	interface B2ErrorResponse {
		status: number;
		code: string;
		message: string;
	}

	// Client options

	interface Auth {
		/** Backblaze B2 account ID or application key ID for the API key. */
		accountId: string;
		/** Backblaze B2 application API key. */
		applicationKey: string;
	}

	interface Options {
		auth: Auth;
		/**
		 * Maximum filesize for the upload to upload as a single upload. Any larger size will be chunked as a Large File upload.
		 * Must be between 100MB and 5GB.
		 * @default 100_000_000
		 */
		maxSmallFileSize?: number;
		/**
		 * Maximum filesize for a copy to run as a single copy. Any larger size will be chunked as a Large File copy.
		 * Must be between 5MB and 5GB.
		 * @default 100_000_000
		 */
		maxSmallCopyFileSize?: number;
		/**
		 * Number of concurrent part copy requests when copying a Large File. Must be a positive integer.
		 * @default os.availableParallelism() * 5
		 */
		maxCopyWorkers?: number;
		/**
		 * URL hostname used for requests made before `authorize()`, which always authenticates against `https://api.backblazeb2.com`.
		 * This omits `b2api/` and the version from the URI.
		 * @default 'https://api.backblazeb2.com'
		 */
		url?: string;
		/**
		 * API version used in the Backblaze B2 url. This follows the `b2api/` part of the URI.
		 * Only `v2` responses match these types.
		 * @default 'v2'
		 */
		version?: string;
		/**
		 * Maximum retries each part can reattempt before erroring when uploading a Large File.
		 * @default 3
		 */
		maxPartAttempts?: number;
		/**
		 * Maximum total errors the collective list of file parts can trigger (below the individual maxPartAttempts) before the Large File upload is considered failed.
		 * @default 10
		 */
		maxTotalErrors?: number;
		/**
		 * Maximum times this library will try to reauthenticate if an auth token expires, before assuming failure.
		 * @default 3
		 */
		maxReauthAttempts?: number;
		/**
		 * Default number of concurrent part uploads for large files.
		 * @default 4
		 */
		defaultUploadConcurrency?: number;
	}

	// Shared B2 types

	type Capability =
		| 'listKeys'
		| 'writeKeys'
		| 'deleteKeys'
		| 'listAllBucketNames'
		| 'listBuckets'
		| 'readBuckets'
		| 'writeBuckets'
		| 'deleteBuckets'
		| 'readBucketRetentions'
		| 'writeBucketRetentions'
		| 'readBucketEncryption'
		| 'writeBucketEncryption'
		| 'readBucketReplications'
		| 'writeBucketReplications'
		| 'readBucketNotifications'
		| 'writeBucketNotifications'
		| 'readBucketLogging'
		| 'writeBucketLogging'
		| 'listFiles'
		| 'readFiles'
		| 'shareFiles'
		| 'writeFiles'
		| 'deleteFiles'
		| 'readFileLegalHolds'
		| 'writeFileLegalHolds'
		| 'readFileRetentions'
		| 'writeFileRetentions'
		| 'bypassGovernance';

	type BucketType = 'allPublic' | 'allPrivate' | 'restricted' | 'snapshot' | 'shared';

	/** Values for the `X-Bz-Test-Mode` header, which make B2 fail some requests on purpose. */
	type TestMode = 'fail_some_uploads' | 'expire_some_account_authorization_tokens' | 'force_cap_exceeded';

	type RetentionMode = 'governance' | 'compliance';

	type LegalHoldValue = 'on' | 'off';

	/** File info metadata. B2 returns keys in lowercase. */
	type FileInfo = Record<string, string>;

	interface ServerSideEncryption {
		mode: 'SSE-B2' | 'SSE-C' | null;
		algorithm: 'AES256' | null;
	}

	/** Settings that B2 hides from keys without the matching read capability. */
	interface AuthorizedValue<T> {
		isClientAuthorizedToRead: boolean;
		/** `null` when `isClientAuthorizedToRead` is `false`. */
		value: T | null;
	}

	interface FileRetention {
		mode: RetentionMode | null;
		/** Milliseconds since the epoch. */
		retainUntilTimestamp: number | null;
	}

	type FileAction = 'start' | 'upload' | 'hide' | 'copy';

	/** A file version, large file, or hide marker. */
	interface B2File {
		accountId: string;
		action: FileAction;
		bucketId: string;
		contentLength: number;
		/** `'none'` for large files and `null` for hide markers. Unverified uploads are prefixed with `unverified:`. */
		contentSha1: string | null;
		contentMd5?: string | null;
		contentType: string | null;
		fileId: string;
		fileInfo: FileInfo;
		fileName: string;
		/** Omitted for hide markers. */
		fileRetention?: AuthorizedValue<FileRetention>;
		/** Omitted for hide markers. */
		legalHold?: AuthorizedValue<LegalHoldValue>;
		/** Omitted when the file is not covered by a replication rule. */
		replicationStatus?: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REPLICA' | null;
		/** Omitted for hide markers. */
		serverSideEncryption?: ServerSideEncryption;
		/** Milliseconds since the epoch. */
		uploadTimestamp: number;
	}

	/** A virtual folder, returned by the list methods when `delimiter` is set. */
	interface B2Folder {
		accountId: string;
		action: 'folder';
		bucketId: string;
		contentLength: 0;
		contentSha1: null;
		contentMd5?: null;
		contentType: null;
		fileId: null;
		fileInfo: FileInfo;
		fileName: string;
		uploadTimestamp: 0;
	}

	interface Part {
		/** The large file ID. */
		fileId: string;
		partNumber: number;
		contentLength: number;
		contentSha1: string;
		contentMd5?: string | null;
		serverSideEncryption?: ServerSideEncryption;
		/** Milliseconds since the epoch. */
		uploadTimestamp: number;
	}

	type CorsOperation =
		| 'b2_download_file_by_name'
		| 'b2_download_file_by_id'
		| 'b2_upload_file'
		| 'b2_upload_part'
		| 's3_delete'
		| 's3_get'
		| 's3_head'
		| 's3_post'
		| 's3_put';

	interface CorsRule {
		corsRuleName: string;
		allowedOrigins: string[];
		allowedOperations: CorsOperation[];
		allowedHeaders?: string[];
		exposeHeaders?: string[];
		maxAgeSeconds: number;
	}

	interface LifecycleRule {
		fileNamePrefix: string;
		daysFromUploadingToHiding: number | null;
		daysFromHidingToDeleting: number | null;
		daysFromStartingToCancelingUnfinishedLargeFiles?: number | null;
	}

	interface RetentionPeriod {
		duration: number;
		unit: 'days' | 'years';
	}

	interface DefaultRetention {
		mode: RetentionMode | null;
		period?: RetentionPeriod | null;
	}

	interface FileLockConfiguration {
		isFileLockEnabled: boolean;
		defaultRetention: DefaultRetention;
	}

	interface BucketServerSideEncryption {
		mode: 'SSE-B2' | null;
		algorithm?: 'AES256';
	}

	interface ReplicationRule {
		replicationRuleName: string;
		destinationBucketId: string;
		fileNamePrefix: string;
		includeExistingFiles: boolean;
		isEnabled: boolean;
		priority: number;
	}

	interface ReplicationConfiguration {
		asReplicationSource?: {
			sourceApplicationKeyId: string;
			replicationRules: ReplicationRule[];
		};
		asReplicationDestination?: {
			sourceToDestinationKeyMapping: Record<string, string>;
		};
	}

	interface Bucket {
		accountId: string;
		bucketId: string;
		bucketName: string;
		bucketType: BucketType;
		bucketInfo: Record<string, string>;
		corsRules: CorsRule[];
		defaultServerSideEncryption?: AuthorizedValue<BucketServerSideEncryption>;
		fileLockConfiguration?: AuthorizedValue<FileLockConfiguration>;
		lifecycleRules: LifecycleRule[];
		replicationConfiguration?: ReplicationConfiguration;
		options: string[];
		revision: number;
	}

	interface ApplicationKey {
		accountId: string;
		applicationKeyId: string;
		keyName: string;
		capabilities: Capability[];
		bucketId?: string | null;
		namePrefix?: string | null;
		/** Milliseconds since the epoch. */
		expirationTimestamp?: number | null;
		options?: string[];
	}

	/** A key as returned by `createKey`, the only time B2 returns its secret. */
	interface NewApplicationKey extends ApplicationKey {
		applicationKey: string;
	}

	// Method options and responses

	interface AuthorizeAccountResponse {
		accountId: string;
		authorizationToken: string;
		allowed: {
			capabilities: Capability[];
			bucketId: string | null;
			bucketName: string | null;
			namePrefix: string | null;
		};
		apiUrl: string;
		downloadUrl: string;
		s3ApiUrl?: string;
		recommendedPartSize: number;
		absoluteMinimumPartSize: number;
		/** Milliseconds since the epoch. */
		applicationKeyExpirationTimestamp?: number | null;
	}

	interface UploadProgress {
		percent: number;
		bytesDispatched: number;
		bytesTotal: number;
	}

	interface CopyProgress {
		percent: number;
		bytesCopied: number;
		bytesTotal: number;
	}

	interface UploadFileOptions {
		/** The target bucket the file is to be uploaded. */
		bucketId: string;
		/** The object keyname that is being uploaded. URL encoded by this method. */
		fileName: string;
		/** Content/mimetype required for file download. B2 accepts `b2/x-auto` to detect it from the file name. */
		contentType: string;
		/** The ID of a large file to resume uploading. */
		largeFileId?: string;
		/** When `true` and `largeFileId` is set, the upload will always proceed with a new fileId, even if the given fileId is invalid/old/wrong. */
		ignoreFileIdError?: boolean;
		/** Callback function on progress of entire upload. */
		onUploadProgress?: (progress: UploadProgress) => void;
		/** Callback function when a fileId is assigned. Triggers at the end of a small file upload. Triggers before the upload of a large file. */
		onFileId?: (fileId: string) => void;
		/**
		 * How frequently the `onUploadProgress` callback is fired during upload, in milliseconds.
		 * @default 250
		 */
		progressInterval?: number;
		/** Overwrite the default part size as defined by the b2 authorization process. Must be at least 5MB. */
		partSize?: number;
		/** File info metadata for the file. Values are converted to strings. */
		info?: Record<string, string | number>;
		/**
		 * When a string is provided, skips the whole-file sha1 computation and uses the given hash.
		 * Set to `false` to skip hashing entirely; small files will use `do_not_verify`, while large file parts are always verified post-upload against B2's response.
		 */
		hash?: string | false;
		/** Enables B2 test mode by setting the `X-Bz-Test-Mode` header, which will cause intermittent artificial failures. */
		testMode?: TestMode;
		/** Number of concurrent part uploads for a large file. Defaults to the client's `defaultUploadConcurrency`. */
		limit?: number;
		/** Overrides the client's `maxPartAttempts` for a small file upload. Ignored for large files. */
		maxPartAttempts?: number;
		/** Overrides the client's `maxTotalErrors` for a small file upload. Ignored for large files. */
		maxTotalErrors?: number;
	}

	interface UploadHandle {
		cancel(): void;
		/** `undefined` until the first progress interval fires. */
		progress(): UploadProgress | undefined;
		/** `null` before the upload starts, then the file once it is finished. Large files return their `fileId` while uploading. */
		info(): B2File | { fileId: string | undefined; } | null | undefined;
	}

	interface CopyHandle {
		cancel(): void;
		/** `undefined` until the first progress interval of a large copy fires. */
		progress(): CopyProgress | undefined;
		/** `null` unless the copy is a large copy, which returns its `fileId` while copying. */
		info(): B2File | { fileId: string | undefined; } | null;
	}

	interface LargeCopyHandle {
		cancel(): void;
		/** `undefined` until the first progress interval fires. */
		progress(): CopyProgress | undefined;
		info(): B2File | { fileId: string | undefined; };
	}

	interface ListPartsOptions {
		/** The ID returned by `b2_start_large_file`. This is the file whose parts will be listed. */
		fileId: string;
		/** The first part to return. */
		startPartNumber?: number;
		/** The maximum number of parts to return from this call. The default value is 100, and the maximum allowed is 1000. */
		maxPartCount?: number;
	}

	interface ListPartsResponse {
		parts: Part[];
		nextPartNumber: number | null;
	}

	interface ListUnfinishedLargeFilesOptions {
		/** The bucket to look for file names in. */
		bucketId: string;
		/** Only return files whose names match this prefix. */
		namePrefix?: string;
		/** The first upload to return. */
		startFileId?: string;
		/** The maximum number of files to return from this call. The default value is 100, and the maximum allowed is 100. */
		maxFileCount?: number;
	}

	interface ListUnfinishedLargeFilesResponse {
		files: B2File[];
		nextFileId: string | null;
	}

	interface CancelLargeFileOptions {
		/** The ID returned by `b2_start_large_file`. */
		fileId: string;
	}

	interface CancelLargeFileResponse {
		fileId: string;
		accountId: string;
		bucketId: string;
		fileName: string;
	}

	interface ListBucketsOptions {
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
		/** Only return this bucket. */
		bucketId?: string;
		/** Only return the bucket with this name. */
		bucketName?: string;
		/** Only return buckets of these types. `'all'` returns every type and cannot be combined with others. */
		bucketTypes?: Array<BucketType | 'all'>;
	}

	interface ListBucketsResponse {
		buckets: Bucket[];
	}

	interface CopyFilePartOptions {
		/** The ID of the source file being copied. */
		sourceFileId: string;
		/** The ID of the large file the part will belong to, as returned by `b2_start_large_file`. */
		largeFileId: string;
		/** A number from 1 to 10000. The parts uploaded for one file must have contiguous numbers, starting with 1. */
		partNumber: number;
		/** The range of bytes to copy, such as `bytes=0-999`. If not provided, the whole source file will be copied. */
		range?: string;
	}

	interface CopyFileOptions {
		/** The ID of the source file being copied. */
		sourceFileId: string;
		/** The name of the new file being created. */
		fileName: string;
		/** Size of the file. If `size`, `hash`, `destinationBucketId` and `contentType` are not all set, they are looked up with an extra class C API call to `b2_get_file_info`. */
		size?: number;
		/** sha1 hash of the source file. */
		hash?: string;
		/** The ID of the bucket where the copied file will be stored. Uses original file bucket when unset. */
		destinationBucketId?: string;
		/** The range of bytes to copy, such as `bytes=0-999`. Only used for small copies. */
		range?: string;
		/** The strategy for how to populate metadata for the new file. Only used for small copies. */
		metadataDirective?: 'COPY' | 'REPLACE';
		/** The MIME type of the new file. Only sent for a small copy when `metadataDirective` is `REPLACE`. */
		contentType?: string;
		/** Callback function on progress of entire copy. Only fired for large copies. */
		onUploadProgress?: (progress: CopyProgress) => void;
		/**
		 * How frequently the `onUploadProgress` callback is fired, in milliseconds.
		 * @default 250
		 */
		progressInterval?: number;
		/** Overwrite the default part size as defined by the b2 authorization process. */
		partSize?: number;
		/** Metadata stored with the new file. Only sent for a small copy when `metadataDirective` is `REPLACE`. */
		fileInfo?: FileInfo;
	}

	interface CopySmallFileOptions {
		sourceFileId: string;
		fileName: string;
		destinationBucketId?: string;
		/** The range of bytes to copy, such as `bytes=0-999`. */
		range?: string;
		metadataDirective?: 'COPY' | 'REPLACE';
		/** Must only be supplied if `metadataDirective` is `REPLACE`. */
		contentType?: string;
		/** Must only be supplied if `metadataDirective` is `REPLACE`. */
		fileInfo?: FileInfo;
	}

	interface CopyLargeFileOptions {
		sourceFileId: string;
		fileName: string;
		destinationBucketId: string;
		contentType: string;
		/** Content size of target large file. */
		size: number;
		/** sha1 hash for the target large file. */
		hash?: string;
		onUploadProgress?: (progress: CopyProgress) => void;
		/** @default 250 */
		progressInterval?: number;
		partSize?: number;
		fileInfo?: FileInfo;
	}

	interface CreateBucketOptions {
		/** The name to give the new bucket. */
		bucketName: string;
		bucketType: 'allPublic' | 'allPrivate';
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
		bucketInfo?: Record<string, string>;
		corsRules?: CorsRule[];
		lifecycleRules?: LifecycleRule[];
		fileLockEnabled?: boolean;
		defaultServerSideEncryption?: BucketServerSideEncryption;
		replicationConfiguration?: ReplicationConfiguration;
	}

	interface UpdateBucketOptions {
		/** The unique ID of the bucket. */
		bucketId: string;
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
		bucketType?: 'allPublic' | 'allPrivate';
		bucketInfo?: Record<string, string>;
		corsRules?: CorsRule[];
		lifecycleRules?: LifecycleRule[];
		fileLockEnabled?: boolean;
		defaultRetention?: DefaultRetention;
		defaultServerSideEncryption?: BucketServerSideEncryption;
		replicationConfiguration?: ReplicationConfiguration;
		/** Only update the bucket if its current revision matches. */
		ifRevisionIs?: number;
	}

	interface DeleteBucketOptions {
		/** The unique ID of the bucket. */
		bucketId: string;
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
	}

	interface ListFileNamesOptions {
		/** The unique ID of the bucket. */
		bucketId: string;
		/** The first file name to return. */
		startFileName?: string;
		/** The maximum number of files to return from this call. The default value is 100, and the maximum is 10000. */
		maxFileCount?: number;
		/** Files returned will be limited to those with the given prefix. */
		prefix?: string;
		/** Groups files under this delimiter into folders, which are returned as {@link B2Folder} entries. */
		delimiter?: string;
	}

	interface ListFileNamesResponse {
		files: Array<B2File | B2Folder>;
		nextFileName: string | null;
	}

	interface ListFileVersionsOptions extends ListFileNamesOptions {
		/** The first file ID to return. `startFileName` must also be provided. */
		startFileId?: string;
	}

	interface ListFileVersionsResponse {
		files: Array<B2File | B2Folder>;
		nextFileName: string | null;
		nextFileId: string | null;
	}

	interface ListKeysOptions {
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
		/** The maximum number of keys to return in the response. Default is 100, maximum is 10000. */
		maxKeyCount?: number;
		/** The first key to return, from a previous response's `nextApplicationKeyId`. */
		startApplicationKeyId?: string;
	}

	interface ListKeysResponse {
		keys: ApplicationKey[];
		nextApplicationKeyId: string | null;
	}

	interface CreateKeyOptions {
		capabilities: Capability[];
		/** A name for this key, up to 100 letters, numbers and `-`. */
		keyName: string;
		/** Defaults to the authorized `accountId`. */
		accountId?: string;
		/** When provided, the key will expire after the given number of seconds. Must be less than 1000 days. */
		validDurationInSeconds?: number;
		/** Restricts the key to this bucket. */
		bucketId?: string;
		/** Restricts access to files whose names start with the prefix. Requires `bucketId`. */
		namePrefix?: string;
	}

	interface DeleteFileVersionOptions {
		/** The name of the file. */
		fileName: string;
		/** The ID of the file. */
		fileId: string;
		/** Must be `true` to delete a file version under governance mode retention. */
		bypassGovernance?: boolean;
	}

	interface DeleteFileVersionResponse {
		fileId: string;
		fileName: string;
	}

	interface DownloadHeaders {
		/** An account or download authorization token. Defaults to the client's token. */
		Authorization?: string;
		/** A standard byte-range request, which will return just part of the stored file. */
		Range?: string;
		b2ContentDisposition?: string;
	}

	interface DownloadFileByIdOptions extends DownloadHeaders {
		fileId: string;
	}

	interface DownloadFileByNameOptions extends DownloadHeaders {
		/** Bucket name. */
		bucket: string;
		/** File name. */
		fileName: string;
	}

	interface GetDownloadAuthorizationOptions {
		/** The identifier for the bucket. */
		bucketId: string;
		/** The file name prefix of files the download authorization token will allow access to. */
		fileNamePrefix: string;
		/** Between 1 and 604800 (one week). */
		validDurationInSeconds: number;
		b2ContentDisposition?: string;
		b2ContentLanguage?: string;
		b2Expires?: string;
		b2CacheControl?: string;
		b2ContentEncoding?: string;
		b2ContentType?: string;
	}

	interface DownloadAuthorization {
		bucketId: string;
		fileNamePrefix: string;
		authorizationToken: string;
	}

	interface HideFileOptions {
		/** The bucket containing the file to hide. */
		bucketId: string;
		/** The name of the file to hide. */
		fileName: string;
	}

	/** Options for `request()`, passed through to the `request` module. */
	interface RequestOptions {
		/** API operation appended after the hostname, `b2api/` and the version, such as `b2_list_buckets`. */
		url?: string;
		/** Full URL or hostname to use instead of the client's `url`. */
		apiUrl?: string;
		/** When `false`, `apiUrl` is used as-is without appending `b2api/`, the version and `url`. */
		appendPath?: boolean;
		/** @default 'get' */
		method?: string;
		/** A request body to send as JSON, or `false` to leave the body unparsed. */
		json?: unknown;
		headers?: Record<string, string | number>;
		[option: string]: unknown;
	}

	// Large upload chunking

	interface BuildLargeUploadChunksOptions {
		/** Total file size in bytes. */
		size: number;
		/** Requested part size in bytes. */
		partSize: number;
		/** Part number to existing part size in bytes, for resumed uploads. */
		uploadedParts?: Record<number, number>;
		/** Last contiguous uploaded part number. */
		lastConsecutivePart?: number;
		/** Last uploaded part number. */
		lastUploadedPart?: number;
		/** Internal resume tracking size. */
		missingPartSize?: number;
	}

	interface LargeUploadChunk {
		attempts: number;
		part: number;
		/** First byte, inclusive. */
		start: number;
		size: number;
		/** Last byte, inclusive. */
		end: number;
	}

	interface LargeUploadChunks {
		partSize: number;
		chunks: LargeUploadChunk[];
		lastPart: number;
		missingPartSize: number;
	}

	/** Thrown by `buildLargeUploadChunks`. `chunk` is set when a specific chunk is invalid. */
	interface LargeUploadChunkError extends Error {
		chunk?: LargeUploadChunk;
	}
}
