import { interceptor } from './interceptor.js';
import { generateMarkdown, generateCSV } from './formatter.js';

/**
 * Main class for NetPacketSnip.
 * NetPacketSnip의 메인 클래스입니다.
 */
const NetPacketSnip = {
    /**
     * Starts the network sniffer.
     * 네트워크 스니퍼를 시작합니다.
     */
    start: () => interceptor.start(),

    /**
     * Stops the network sniffer.
     * 네트워크 스니퍼를 중지합니다.
     */
    stop: () => interceptor.stop(),

    /**
     * Clear all captured logs.
     * 캡처된 모든 로그를 지웁니다.
     */
    clear: () => interceptor.clearLogs(),

    /**
     * Get the raw logs.
     * 원본 로그를 가져옵니다.
     * @returns {Array} List of logs. / 로그 목록입니다.
     */
    getLogs: () => interceptor.getLogs(),

    /**
     * Get the logs formatted as a Markdown table.
     * 로그를 마크다운 표 형식으로 가져옵니다.
     * @returns {string} Markdown string. / 마크다운 문자열입니다.
     */
    getMarkdown: () => generateMarkdown(interceptor.getLogs()),

    /**
     * Triggers a download of the logs as a CSV file.
     * 로그를 CSV 파일로 다운로드합니다.
     * @param {string} filename - Optional filename (default: network_logs.csv). / 선택적 파일 이름 (기본값: network_logs.csv).
     */
    downloadCSV: (filename = 'network_logs.csv') => {
        const csv = generateCSV(interceptor.getLogs());
        if (!csv) {
            console.warn("No logs to download. / 다운로드할 로그가 없습니다.");
            return;
        }

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
};

export default NetPacketSnip;
