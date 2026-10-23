import { BaseWsExceptionFilter, WsException } from "@nestjs/websockets";
import { ArgumentsHost, HttpException } from "@nestjs/common";

export class HttpToWsExceptionFilter extends BaseWsExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = exception.getResponse() as { statusCode: number, error: string, message: string | string[] };
    const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
    const wsException = new WsException(message);
    super.catch(wsException, host);
  }
}
