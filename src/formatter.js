/**
 * Formatters for network logs.
 * 네트워크 로그를 위한 포맷터입니다.
 */

/**
 * Generates a Markdown table from the network logs.
 * 네트워크 로그로부터 마크다운 표를 생성합니다.
 * 
 * @param {Array} logs - The list of network logs. / 네트워크 로그 목록입니다.
 * @returns {string} - The Markdown table string. / 마크다운 표 문자열입니다.
 */
export function generateMarkdown(logs) {
    if (!logs || logs.length === 0) {
        return "No network activity recorded. / 기록된 네트워크 활동이 없습니다.";
    }

    const header = `| ID | Method | URL | Status | Duration (ms) | Type | Timestamp |\n|---|---|---|---|---|---|---|`;
    const rows = logs.map(log => {
        const timestamp = new Date(log.startTime).toLocaleTimeString();
        return `| ${log.id} | **${log.method}** | \`${log.url}\` | ${log.status} | ${log.duration}ms | ${log.initiator} | ${timestamp} |`;
    }).join('\n');

    return `### Network Activity Log / 네트워크 활동 로그\n\n${header}\n${rows}\n`;
}

/**
 * Converts network logs to CSV format.
 * 네트워크 로그를 CSV 형식으로 변환합니다.
 * 
 * @param {Array} logs - The list of network logs. / 네트워크 로그 목록입니다.
 * @returns {string} - The CSV string. / CSV 문자열입니다.
 */
export function generateCSV(logs) {
    if (!logs || logs.length === 0) {
        return "";
    }

    const headers = ["ID", "Method", "URL", "Status", "Duration(ms)", "Type", "Timestamp", "Request Body", "Response Body"];
    const csvRows = [headers.join(",")];

    for (const log of logs) {
        const timestamp = new Date(log.startTime).toISOString();
        const escape = (str) => {
            if (str === null || str === undefined) return "";
            const stringified = typeof str === 'object' ? JSON.stringify(str) : String(str);
            return `"${stringified.replace(/"/g, '""')}"`;
        };

        const row = [
            log.id,
            log.method,
            log.url,
            log.status,
            log.duration,
            log.initiator,
            timestamp,
            escape(log.requestBody),
            escape(log.responseBody)
        ];
        csvRows.push(row.join(","));
    }

    return csvRows.join("\n");
}
