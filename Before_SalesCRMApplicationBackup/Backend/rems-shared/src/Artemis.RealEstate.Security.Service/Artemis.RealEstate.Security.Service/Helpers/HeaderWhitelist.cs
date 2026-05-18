namespace Artemis.RealEstate.Security.Service.Helpers
{
    public static class HeaderWhitelist
    {
        public static readonly HashSet<string> AllowedRequestHeaders = new(StringComparer.OrdinalIgnoreCase)
        {
            "Accept",
            "Accept-Encoding",
            "Accept-Language",
            "Content-Type",
            "If-None-Match",
            "If-Modified-Since",
            "Range",
            "User-Agent",
            "X-Requested-With",
            "X-Correlation-ID"
        };

        public static bool IsAllowed(string header) => AllowedRequestHeaders.Contains(header);
    }
}
