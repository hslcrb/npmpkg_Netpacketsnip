/**
 * Network interception logic.
 * 네트워크 가로채기 로직입니다.
 */

class NetSnipInterceptor {
    constructor() {
        this.logs = [];
        this.originalFetch = null;
        this.originalXHR = null;
        this.isMonitoring = false;
        this.listeners = [];
    }

    /**
     * Start monitoring network traffic.
     * 네트워크 트래픽 모니터링을 시작합니다.
     */
    start() {
        if (this.isMonitoring) return;

        if (typeof window !== 'undefined') {
            this.monkeyPatchFetch();
            this.monkeyPatchXHR();
            this.isMonitoring = true;
            console.log("[NetMAC] Network Sniffer Started. / 네트워크 스니퍼가 시작되었습니다.");
        } else {
            console.warn("[NetMAC] Environment not supported (Browser only). / 지원되지 않는 환경입니다 (브라우저 전용).");
        }
    }

    /**
     * Stop monitoring network traffic and restore original functions.
     * 네트워크 트래픽 모니터링을 중지하고 원래 기능을 복원합니다.
     */
    stop() {
        if (!this.isMonitoring) return;

        if (window.fetch && this.originalFetch) {
            window.fetch = this.originalFetch;
        }
        if (window.XMLHttpRequest && this.originalXHR) {
            window.XMLHttpRequest.prototype.open = this.originalXHR.open;
            window.XMLHttpRequest.prototype.send = this.originalXHR.send;
        }

        this.isMonitoring = false;
        console.log("[NetMAC] Network Sniffer Stopped. / 네트워크 스니퍼가 중지되었습니다.");
    }

    /**
     * Add a log entry.
     * 로그 항목을 추가합니다.
     * @param {Object} log - The log object. / 로그 객체입니다.
     */
    addLog(log) {
        this.logs.push(log);
        this.notifyListeners(log);
    }

    /**
     * Subscribe to new logs.
     * 새로운 로그를 구독합니다.
     * @param {Function} callback 
     */
    subscribe(callback) {
        this.listeners.push(callback);
    }

    notifyListeners(log) {
        this.listeners.forEach(cb => cb(log));
    }

    /**
     * Get all captured logs.
     * 캡처된 모든 로그를 가져옵니다.
     * @returns {Array}
     */
    getLogs() {
        return this.logs;
    }

    /**
     * Clear all logs.
     * 모든 로그를 지웁니다.
     */
    clearLogs() {
        this.logs = [];
    }

    monkeyPatchFetch() {
        this.originalFetch = window.fetch;
        const self = this;

        window.fetch = async function (...args) {
            const startTime = Date.now();
            const id = Math.random().toString(36).substr(2, 9);
            const url = args[0] instanceof Request ? args[0].url : args[0];
            const method = (args[0] instanceof Request ? args[0].method : (args[1]?.method || "GET")).toUpperCase();

            const logEntry = {
                id,
                method,
                url,
                startTime,
                initiator: 'fetch',
                requestBody: args[1]?.body || null,
                status: 'pending',
                duration: 0,
                responseBody: null
            };

            try {
                const response = await self.originalFetch.apply(this, args);

                const clone = response.clone();
                const duration = Date.now() - startTime;

                logEntry.status = response.status;
                logEntry.duration = duration;

                // Try to read textual content for logging
                // 텍스트 콘텐츠 읽기 시도
                try {
                    const text = await clone.text();
                    logEntry.responseBody = text.slice(0, 1000); // Limit size / 크기 제한
                } catch (e) {
                    logEntry.responseBody = '[Binary/Stream]';
                }

                self.addLog(logEntry);
                return response;
            } catch (error) {
                logEntry.status = 'error';
                logEntry.duration = Date.now() - startTime;
                logEntry.responseBody = error.message;
                self.addLog(logEntry);
                throw error;
            }
        };
    }

    monkeyPatchXHR() {
        this.originalXHR = {
            open: window.XMLHttpRequest.prototype.open,
            send: window.XMLHttpRequest.prototype.send
        };
        const self = this;

        window.XMLHttpRequest.prototype.open = function (method, url, ...args) {
            this._netSnipData = {
                id: Math.random().toString(36).substr(2, 9),
                method: method.toUpperCase(),
                url: url,
                startTime: Date.now(),
                initiator: 'xhr'
            };
            return self.originalXHR.open.apply(this, [method, url, ...args]);
        };

        window.XMLHttpRequest.prototype.send = function (body) {
            if (this._netSnipData) {
                this._netSnipData.requestBody = body;

                this.addEventListener('loadend', () => {
                    if (!this._netSnipData) return;

                    const duration = Date.now() - this._netSnipData.startTime;
                    this._netSnipData.status = this.status;
                    this._netSnipData.duration = duration;

                    // XHR response types vary
                    if (this.responseType === '' || this.responseType === 'text') {
                        this._netSnipData.responseBody = this.responseText ? this.responseText.slice(0, 1000) : '';
                    } else {
                        this._netSnipData.responseBody = `[${this.responseType}]`;
                    }

                    self.addLog(this._netSnipData);
                });
            }
            return self.originalXHR.send.apply(this, [body]);
        };
    }
}

export const interceptor = new NetSnipInterceptor();
