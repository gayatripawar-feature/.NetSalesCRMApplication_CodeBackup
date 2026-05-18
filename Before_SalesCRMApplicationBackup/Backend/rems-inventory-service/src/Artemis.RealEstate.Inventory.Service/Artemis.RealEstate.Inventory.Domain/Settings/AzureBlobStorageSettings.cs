namespace Artemis.RealEstate.Inventory.Domain.Settings
{
    public class AzureBlobStorageSettings
    {
        public string ConnectionString { get; set; }
        public Dictionary<string, BlobContainerSettings> Containers { get; set; }
    }
}
