import {
  HopByHopHeaders,
  hostValue,
  OverwriteHeaders,
} from "../lib/headers.js";
import type { RequestHeaders } from "../types/request.js";

export function extractHeaders(headers: RequestHeaders) {
  const { endToEndHeaders, hopByHopHeaders } = classifyHeaders(headers);

  return {
    endToEndHeaders,
    hopByHopHeaders,
  };
}

export function overwriteHeaders(headers: RequestHeaders, overwriteValues?: Record<string, string>) {
  const newHeaders: Record<string, string> = {};

  for (const header in headers) {
    switch (header) {
      case OverwriteHeaders.HOST:
        newHeaders[header] = overwriteValues?.[header] ?? hostValue;
        break;
      default:
        newHeaders[header] = headers[header]!;
    }
  }

  return newHeaders
}

function classifyHeaders(headers: RequestHeaders) {
  const endToEndHeaders: Record<string, string> = {};
  const hopByHopHeaders: Record<string, string> = {};
  const endToEndHeadersSet = new Set<string>();
  const hopByHopHeadersSet = new Set<string>();
  const hopHeadersSet = new Set(Object.values(HopByHopHeaders));

  for (const header in headers) {
    if (hopHeadersSet.has(header)) {
      hopByHopHeadersSet.add(header);
    } else {
      endToEndHeadersSet.add(header);
    }
  }

  endToEndHeadersSet.forEach((header: string) => {
    endToEndHeaders[header] = headers[header]!;
  });

  hopByHopHeadersSet.forEach((header: string) => {
    hopByHopHeaders[header] = headers[header]!;
  });

  return {
    endToEndHeaders,
    hopByHopHeaders,
  };
}
