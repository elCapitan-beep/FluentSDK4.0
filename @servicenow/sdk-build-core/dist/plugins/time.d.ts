import type { TimeDuration } from '@servicenow/sdk/core';
export declare function formatDateToPlatformFormat(date: Date | undefined): string;
export declare function parseGlideDuration(dateTimeStr: string | undefined): TimeDuration | undefined;
export declare function parseDateTime(dateTimeStr: string | undefined): {
    year: number;
    month: number;
    day: number;
    hours: number;
    minutes: number;
    seconds: number;
} | undefined;
export declare function durationFieldToXML(duration: TimeDuration): Date;
