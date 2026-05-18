// import i18n from "../utils/i18n";
import { toast } from "react-toastify";

//API Error Codes
export const NOT_FOUND = 404;
export const BAD_REQUEST = 400;
export const UNAUTHORIZED = 401;
export const FORBIDDEN = 403;
export const INTERNAL_SERVER_ERROR = 500;
export const BAD_GATEWAY = 502;
export const SERVICE_UNAVAILABLE = 503;
export const GATEWAY_TIMEOUT = 504;
export const SUCCESS = 200;
export const CREATED = 201;
export const NO_CONTENT = 204;
export const ACCEPTED = 202;
export const MOVED_PERMANENTLY = 301;
export const FOUND = 302;

//App Error Codes

export const handleErrorCode = (error) => {
  // Use i18n.t() directly instead of useTranslation() hook to avoid React hook errors
  // const t = (key, defaultValue) => i18n.t(key, defaultValue);
  
  switch (error.status) {
    case NOT_FOUND:
        //toast.error("Resource not found.");
      return "Not Found";
    case BAD_REQUEST:
        toast.error("Bad Request");
      return "Bad Request";
    case UNAUTHORIZED:
      toast.error("Unauthorized");
      return "Unauthorized";
    case FORBIDDEN:
      toast.error("Forbidden");
      return "Forbidden";
    case INTERNAL_SERVER_ERROR:
      toast.error("Internal Server Error");
      return "Internal Server Error";
    case BAD_GATEWAY:
      toast.error("Bad Gateway Error");
      return "Bad Gateway";
    case SERVICE_UNAVAILABLE:
      toast.error("Service Unavailable");
      return "Service Unavailable";
    case GATEWAY_TIMEOUT:
      toast.error("Gateway Timeout");
      return "Gateway Timeout";
    default:
      toast.error("Something went wrong");
      return "Something went wrong";
  }
};