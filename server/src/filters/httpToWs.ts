import { BaseWsExceptionFilter, WsException } from "@nestjs/websockets";
import { ArgumentsHost, Catch, HttpException } from "@nestjs/common";

/* the first object shape is from class validator errors, and responses can be strings when HttpExceptions are caught */
type CaughtResponse = {
  statusCode: number,
  error: string,
  message: string | string[]
} | string

@Catch(HttpException)
export class HttpToWsExceptionFilter extends BaseWsExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response: CaughtResponse = exception.getResponse() as CaughtResponse;

    const message = typeof response === "string" ? response :
      (Array.isArray(response.message) ? response.message.join(', ') : response.message);

    const wsException = new WsException(message);
    super.catch(wsException, host);
  }
}
