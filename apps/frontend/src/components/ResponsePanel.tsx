import { Button } from './Button';
import { useState, type ReactElement } from 'react';
import { Loader2, AlertTriangle, Send, Download } from 'lucide-react';
import { getStatusBadgeColor, formatBytes, downloadResponseBody, getGraphQLResponseInfo } from '../helpers/response';
import { ResponseBody } from './response/ResponseBody';
import { ResponseHeaders } from './response/ResponseHeaders';
import { ResponseTests } from './response/ResponseTests';
import { GraphQLResponseErrors } from './response/GraphQLResponseErrors';
import { ResponseOAuthToken } from './response/ResponseOAuthToken';
import type { ProxyResponse, StreamingResponse } from '../store/request/types';
import type { TestResult } from '../helpers/scriptRunner';

type ResponseTab = 'body' | 'graphql-errors' | 'headers' | 'test-results' | 'token';

interface ResponsePanelProps {
  response: ProxyResponse | StreamingResponse | null;
  loading: boolean;
  error: string | null;
  isDarkMode: boolean;
  testResults?: TestResult[];
  requestUrl?: string;
  isGraphQL?: boolean;
  /** OAuth config attached to the request (enables the Token tab). */
  oauthConfigId?: string | null;
}

function renderTabLabel(tab: ResponseTab, testResults: TestResult[] | undefined): string | ReactElement {
  if (tab !== 'test-results') {
    return tab.charAt(0).toUpperCase() + tab.slice(1);
  }

  if (!testResults || testResults.length === 0) {
    return 'Test Results';
  }

  const passed = testResults.filter(r => r.passed).length;
  const allPassed = passed === testResults.length;

  return (
    <span className="flex items-center gap-1.5">
      <span>Test Results</span>
      <span
        className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-xs font-medium ${
          allPassed
            ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400'
            : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
        }`}
      >
        {passed}/{testResults.length}
      </span>
    </span>
  );
}

export function ResponsePanel({ response, loading, error, isDarkMode, testResults, requestUrl, isGraphQL = false, oauthConfigId }: Readonly<ResponsePanelProps>) {
  const [activeResponseTab, setActiveResponseTab] = useState<ResponseTab>('body');

  const isStreaming = response && 'isStreaming' in response && response.isStreaming;
  const streamingResponse = isStreaming ? (response as StreamingResponse) : null;
  let responseSize = 0;
  
  if (isStreaming) {
    responseSize = new Blob([JSON.stringify(streamingResponse!.events)]).size;
  } else if (response && 'body' in response && response.body) {
    responseSize = new Blob([response.body]).size;
  }

  const graphqlInfo = isGraphQL && response && !isStreaming
    ? getGraphQLResponseInfo(response as ProxyResponse)
    : null;

  if (loading && !(isStreaming && streamingResponse!.events.length > 0)) {
    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 bg-gray-50 dark:bg-gray-800 flex items-center h-12">
          <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100">Response</h3>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
              <Loader2 className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-spin" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">Sending Request</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Waiting for response...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 bg-gray-50 dark:bg-gray-800 flex items-center h-12">
          <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100">Response</h3>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-lg px-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">Request Failed</p>
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 bg-gray-50 dark:bg-gray-800 flex items-center h-12">
          <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100">Response</h3>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
              <Send className="w-6 h-6 text-gray-400 dark:text-gray-500 rotate-45 -ml-1" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">No Response Yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Send a request to see the response</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs: ResponseTab[] = [
    'body',
    ...(graphqlInfo?.errors.length ? ['graphql-errors' as const] : []),
    'headers',
    'test-results',
    ...(oauthConfigId ? ['token' as const] : []),
  ];

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 min-h-0">
      <div className="border-b border-gray-200 dark:border-gray-700 px-4 bg-gray-50 dark:bg-gray-800 flex items-center min-h-12 py-2 shrink-0">
        <div className="flex flex-wrap items-center w-full gap-x-3 gap-y-2">
          <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100 shrink-0 mr-auto">
            Response{' '}
            {isStreaming && (
              <span className="text-blue-600 dark:text-blue-400">(SSE)</span>
            )}
          </h3>
          <div className="flex items-center gap-x-2 gap-y-2 text-sm flex-wrap">
            {graphqlInfo?.errors.length ? (
              <span
                aria-label={graphqlInfo.isPartial ? 'GraphQL response contains partial data' : 'GraphQL response contains errors'}
                className={`px-2 py-1 rounded font-medium text-xs ${
                graphqlInfo.isPartial
                  ? 'bg-amber-200 text-amber-950 dark:bg-amber-900 dark:text-amber-100'
                  : 'bg-red-200 text-red-950 dark:bg-red-900 dark:text-red-100'
              }`}
              >
                {graphqlInfo.isPartial ? 'Partial' : 'Errors'}
              </span>
            ) : null}
            <span className={`px-2 py-1 rounded font-medium text-xs whitespace-nowrap ${getStatusBadgeColor(response.status)}`}>
              {response.status} {response.statusText}
            </span>
            <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap" data-tooltip-id="app-tooltip" data-tooltip-content={`Response time: ${response.duration}ms`}>
              {response.duration}ms
            </span>
            {isStreaming ? (
              <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap" data-tooltip-id="app-tooltip" data-tooltip-content={`Events: ${streamingResponse!.events.length}`}>
                {streamingResponse!.events.length} events
              </span>
            ) : (
              <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap" data-tooltip-id="app-tooltip" data-tooltip-content={`Size: ${formatBytes(responseSize)}`}>
                {formatBytes(responseSize)}
              </span>
            )}
            {!isStreaming && (response as ProxyResponse).body && (
              <Button
                onClick={() => downloadResponseBody(response as ProxyResponse, requestUrl)}
                variant="ghost"
                size="sm"
                data-tooltip-id="app-tooltip"
                data-tooltip-content="Download response body"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700 shrink-0">
        <div className="flex px-3 h-11">
          {tabs.map(tab => (
            <Button
              key={tab}
              onClick={() => setActiveResponseTab(tab)}
              variant="ghost"
              size="md"
              className={`px-4 py-3 text-sm font-medium capitalize rounded-none border-b-2 ${
                activeResponseTab === tab
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {tab === 'graphql-errors'
                ? `Errors (${graphqlInfo?.errors.length ?? 0})`
                : renderTabLabel(tab, testResults)}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {activeResponseTab === 'body' && <ResponseBody response={response} isDarkMode={isDarkMode} />}
        {activeResponseTab === 'graphql-errors' && graphqlInfo && (
          <GraphQLResponseErrors errors={graphqlInfo.errors} />
        )}
        {activeResponseTab === 'headers' && <ResponseHeaders headers={response.headers} />}
        {activeResponseTab === 'test-results' && <ResponseTests testResults={testResults} />}
        {activeResponseTab === 'token' && oauthConfigId && <ResponseOAuthToken configId={oauthConfigId} />}
      </div>
    </div>
  );
}
