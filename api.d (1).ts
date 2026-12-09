import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { Bookmark, BookmarkInput, HealthStatus, HistoryEntry, HistoryInput, ListHistoryParams } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListBookmarksUrl: () => string;
/**
 * @summary List all bookmarks
 */
export declare const listBookmarks: (options?: RequestInit) => Promise<Bookmark[]>;
export declare const getListBookmarksQueryKey: () => readonly ["/api/bookmarks"];
export declare const getListBookmarksQueryOptions: <TData = Awaited<ReturnType<typeof listBookmarks>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listBookmarks>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listBookmarks>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListBookmarksQueryResult = NonNullable<Awaited<ReturnType<typeof listBookmarks>>>;
export type ListBookmarksQueryError = ErrorType<unknown>;
/**
 * @summary List all bookmarks
 */
export declare function useListBookmarks<TData = Awaited<ReturnType<typeof listBookmarks>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listBookmarks>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateBookmarkUrl: () => string;
/**
 * @summary Create a bookmark
 */
export declare const createBookmark: (bookmarkInput: BookmarkInput, options?: RequestInit) => Promise<Bookmark>;
export declare const getCreateBookmarkMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createBookmark>>, TError, {
        data: BodyType<BookmarkInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createBookmark>>, TError, {
    data: BodyType<BookmarkInput>;
}, TContext>;
export type CreateBookmarkMutationResult = NonNullable<Awaited<ReturnType<typeof createBookmark>>>;
export type CreateBookmarkMutationBody = BodyType<BookmarkInput>;
export type CreateBookmarkMutationError = ErrorType<unknown>;
/**
* @summary Create a bookmark
*/
export declare const useCreateBookmark: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createBookmark>>, TError, {
        data: BodyType<BookmarkInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createBookmark>>, TError, {
    data: BodyType<BookmarkInput>;
}, TContext>;
export declare const getDeleteBookmarkUrl: (id: number) => string;
/**
 * @summary Delete a bookmark
 */
export declare const deleteBookmark: (id: number, options?: RequestInit) => Promise<void>;
export declare const getDeleteBookmarkMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteBookmark>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteBookmark>>, TError, {
    id: number;
}, TContext>;
export type DeleteBookmarkMutationResult = NonNullable<Awaited<ReturnType<typeof deleteBookmark>>>;
export type DeleteBookmarkMutationError = ErrorType<unknown>;
/**
* @summary Delete a bookmark
*/
export declare const useDeleteBookmark: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteBookmark>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteBookmark>>, TError, {
    id: number;
}, TContext>;
export declare const getListHistoryUrl: (params?: ListHistoryParams) => string;
/**
 * @summary List browsing history
 */
export declare const listHistory: (params?: ListHistoryParams, options?: RequestInit) => Promise<HistoryEntry[]>;
export declare const getListHistoryQueryKey: (params?: ListHistoryParams) => readonly ["/api/history", ...ListHistoryParams[]];
export declare const getListHistoryQueryOptions: <TData = Awaited<ReturnType<typeof listHistory>>, TError = ErrorType<unknown>>(params?: ListHistoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listHistory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listHistory>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof listHistory>>>;
export type ListHistoryQueryError = ErrorType<unknown>;
/**
 * @summary List browsing history
 */
export declare function useListHistory<TData = Awaited<ReturnType<typeof listHistory>>, TError = ErrorType<unknown>>(params?: ListHistoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listHistory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getAddHistoryUrl: () => string;
/**
 * @summary Add a history entry
 */
export declare const addHistory: (historyInput: HistoryInput, options?: RequestInit) => Promise<HistoryEntry>;
export declare const getAddHistoryMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof addHistory>>, TError, {
        data: BodyType<HistoryInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof addHistory>>, TError, {
    data: BodyType<HistoryInput>;
}, TContext>;
export type AddHistoryMutationResult = NonNullable<Awaited<ReturnType<typeof addHistory>>>;
export type AddHistoryMutationBody = BodyType<HistoryInput>;
export type AddHistoryMutationError = ErrorType<unknown>;
/**
* @summary Add a history entry
*/
export declare const useAddHistory: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof addHistory>>, TError, {
        data: BodyType<HistoryInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof addHistory>>, TError, {
    data: BodyType<HistoryInput>;
}, TContext>;
export declare const getClearHistoryUrl: () => string;
/**
 * @summary Clear all browsing history
 */
export declare const clearHistory: (options?: RequestInit) => Promise<void>;
export declare const getClearHistoryMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof clearHistory>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof clearHistory>>, TError, void, TContext>;
export type ClearHistoryMutationResult = NonNullable<Awaited<ReturnType<typeof clearHistory>>>;
export type ClearHistoryMutationError = ErrorType<unknown>;
/**
* @summary Clear all browsing history
*/
export declare const useClearHistory: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof clearHistory>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof clearHistory>>, TError, void, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map