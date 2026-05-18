namespace Artemis.RealEstate.Security.Service
{
    public class AppSettings
    {
        public List<DownStreamApiOption> DownstreamApi { get; set; }
    }

    public class DownStreamApiOption
    {
        public string ApiName { get; set; } = string.Empty;
        public string BaseUri { get; set; } = string.Empty;
        public List<string> Scopes { get; set; } = new();
    }
}
