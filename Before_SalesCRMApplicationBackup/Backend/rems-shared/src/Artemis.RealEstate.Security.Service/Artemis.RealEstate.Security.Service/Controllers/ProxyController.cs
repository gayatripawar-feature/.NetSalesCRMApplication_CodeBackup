using Artemis.RealEstate.Security.Service.Helpers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Microsoft.Identity.Abstractions;
using System.Net.Http.Headers;


namespace Artemis.RealEstate.Security.Service.Controllers
{
    [Route("{service}/{**restOfThePath}")]
    [Authorize]
    [ApiController]
    public class ProxyController : ControllerBase
    {
        private readonly IHttpClientFactory _httpFactory;
        private readonly ILogger<ProxyController> _logger;
        private readonly IAuthorizationHeaderProvider _authorizationHeaderProvider;
        private readonly IOptions<AppSettings> _options;

        public ProxyController(IHttpClientFactory httpFactory, IAuthorizationHeaderProvider authorizationHeaderProvider, IOptions<AppSettings> options, ILogger<ProxyController> logger)
        {
            _logger = logger;
            _options = options;
            _httpFactory = httpFactory;
            _authorizationHeaderProvider = authorizationHeaderProvider;
        }


        [HttpGet, HttpPost, HttpPut, HttpDelete, HttpPatch]
        public async Task<IActionResult> Proxy(string service, string restOfThePath)
        {

            var downStreamApi = _options.Value.DownstreamApi?.Where(s => s.ApiName.Equals(service, StringComparison.InvariantCultureIgnoreCase)).FirstOrDefault();
            if (downStreamApi is null) return NotFound(new { error = "Unknown service or Downstream client not configured" });

            var client = _httpFactory.CreateClient(downStreamApi.ApiName);

            // Append query string if present
            var queryString = Request.QueryString.HasValue ? Request.QueryString.Value : string.Empty;
            var targetUri = new Uri($"{downStreamApi.BaseUri}{restOfThePath}{queryString}");

            // Create outgoing request and copy allowed headers
            var forward = new HttpRequestMessage(new HttpMethod(Request.Method), targetUri);

            // After the token has been returned by Microsoft.Identity.Web, add it to the HTTP authorization header before making the call to access the todolist service.
            var authorizationHeader = await _authorizationHeaderProvider.CreateAuthorizationHeaderForUserAsync(downStreamApi.Scopes, null, HttpContext.User);
            forward.Headers.Remove("Authorization");
            forward.Headers.Add("Authorization", authorizationHeader);


            foreach (var header in Request.Headers)
            {
                if (!HeaderWhitelist.IsAllowed(header.Key)) continue;
                if (!forward.Headers.TryAddWithoutValidation(header.Key, header.Value.ToArray()))
                {
                    // Some headers belong to content headers
                    forward.Content ??= new StreamContent(Stream.Null);
                    forward.Content.Headers.TryAddWithoutValidation(header.Key, header.Value.ToArray());
                }
            }



            // Enable buffering so body can be read multiple times
            Request.EnableBuffering();
            Request.Body.Position = 0;

            if (Request.HasFormContentType)
            {
                var form = await Request.ReadFormAsync();

                var multipart = new MultipartFormDataContent();

                foreach (var field in form)
                {
                    multipart.Add(new StringContent(field.Value), field.Key);
                }

                foreach (var file in form.Files)
                {
                    var fileStream = file.OpenReadStream();
                    var fileContent = new StreamContent(fileStream);
                    fileContent.Headers.ContentType = MediaTypeHeaderValue.Parse(file.ContentType);

                    multipart.Add(fileContent, file.Name, file.FileName);
                }

                forward.Content = multipart;
            }
            else if (Request.ContentLength > 0)
            {
                var memoryStream = new MemoryStream();
                await Request.Body.CopyToAsync(memoryStream);
                memoryStream.Position = 0;

                forward.Content = new StreamContent(memoryStream);

                if (!string.IsNullOrEmpty(Request.ContentType))
                    forward.Content.Headers.ContentType =
                        MediaTypeHeaderValue.Parse(Request.ContentType);
            }



            HttpResponseMessage downstreamResponse;
            try
            {
                downstreamResponse = await client.SendAsync(forward, HttpCompletionOption.ResponseHeadersRead, HttpContext.RequestAborted);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Downstream call failed to {Uri}", targetUri);
                return StatusCode(502, new { error = "Downstream request failed" });
            }

            // Copy status and headers back, but remove hop-by-hop headers
            foreach (var header in downstreamResponse.Headers)
                Response.Headers[header.Key] = header.Value.ToArray();

            foreach (var header in downstreamResponse.Content.Headers)
                Response.Headers[header.Key] = header.Value.ToArray();

            Response.Headers.Remove("transfer-encoding");
            Response.StatusCode = (int)downstreamResponse.StatusCode;
            var stream = await downstreamResponse.Content.ReadAsStreamAsync();
            var contentType = downstreamResponse.Content.Headers.ContentType?.ToString() ?? "application/octet-stream";

            return new FileStreamResult(stream, contentType);
        }
    }
}
