"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NoOpTelemetry = void 0;
/**
 * This is a no-op telemetry implementation that does nothing.
 */
class NoOpTelemetry {
    startTimerEvent() {
        return {
            end: () => ({ name: '', data: {} }),
        };
    }
    start = () => Promise.resolve();
    sendEvent = () => Promise.resolve();
    error = () => Promise.resolve();
}
exports.NoOpTelemetry = NoOpTelemetry;
//# sourceMappingURL=index.js.map