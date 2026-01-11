export enum LogLevel {
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    DEBUG = 'DEBUG',
}

export class Logger {
    private serviceName: string;

    constructor(serviceName: string) {
        this.serviceName = serviceName;
    }

    private formatMessage(level: LogLevel, message: string, meta?: any) {
        return JSON.stringify({
            timestamp: new Date().toISOString(),
            service: this.serviceName,
            level,
            message,
            meta,
        });
    }

    info(message: string, meta?: any) {
        console.log(this.formatMessage(LogLevel.INFO, message, meta));
    }

    warn(message: string, meta?: any) {
        console.warn(this.formatMessage(LogLevel.WARN, message, meta));
    }

    error(message: string, meta?: any) {
        console.error(this.formatMessage(LogLevel.ERROR, message, meta));
    }

    debug(message: string, meta?: any) {
        if (process.env.NODE_ENV === 'development') {
            console.debug(this.formatMessage(LogLevel.DEBUG, message, meta));
        }
    }
}
