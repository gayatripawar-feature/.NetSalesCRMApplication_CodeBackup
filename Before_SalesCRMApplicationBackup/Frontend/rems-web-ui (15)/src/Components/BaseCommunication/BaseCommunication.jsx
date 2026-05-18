import { handleErrorCode, SUCCESS, CREATED } from "./errorCode.jsx";
import {baseURL_AUTH_LOGIN} from "./constants.jsx";
import { toast } from 'react-toastify';

export default class BaseCommunication {

  constructor(headers, URL, method, data, options) {
    this.URL = URL;
    this.headers = headers;
    this.method = method;
    this.data = data;
    this.options = options;
  }


  async request() {
    const config = {
      ...this.options,
      headers: { ...this.headers },
      method: this.method,
      credentials: "include", // Include cookies for authentication
      redirect: "manual" // Prevent automatic redirect following
    };

    // Handle FormData - don't stringify and remove Content-Type header
    if (this.data instanceof FormData) {
      config.body = this.data;
      // Remove Content-Type header for FormData (browser will set it with boundary)
      delete config.headers['Content-Type'];
    } else if (this.data) {
      // config.body = this.data
      if (this.data instanceof FormData) {
        config.body = this.data;
        delete config.headers['Content-Type'];
      } else if (this.data) {
        // If headers indicate JSON, stringify the object
        if (config.headers['Content-Type'] === 'application/json' && typeof this.data === 'object') {
          config.body = JSON.stringify(this.data);
        } else {
          config.body = this.data;
        }
      }

    }

    try {
      const response = await fetch(this.URL, config);

      // Check if response is a redirect (to Azure AD login)
      if (response.type === "opaqueredirect" || response.status === 302 || response.status === 401) {
        console.warn(" Authentication required. Redirecting to login...");
        window.location.href = baseURL_AUTH_LOGIN + encodeURIComponent(window.location.href);
        const apiError = new Error("Authentication required");
        apiError.status = 401;
        throw apiError;
      }

      if (response.ok || response.status === 200 || response.status === 201) {
        const result = await response.json();     
        if(result){
            return result;
        }        
      }
      // Create error object with status from response
      const errorMessage = handleErrorCode(response);
      const apiError = new Error(errorMessage);
      apiError.status = response.status;
      apiError.statusText = response.statusText;
      apiError.data = { message: errorMessage };
      throw apiError;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
