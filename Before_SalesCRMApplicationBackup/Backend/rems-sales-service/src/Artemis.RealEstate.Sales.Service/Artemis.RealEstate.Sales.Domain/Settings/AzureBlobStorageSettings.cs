using Artemis.RealEstate.Sales.Domain.ClientEntities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Settings
{
    public class AzureBlobStorageSettings
    {
        public string ConnectionString { get; set; }
        public Dictionary<string, BlobContainerSettings> Containers { get; set; }
    }
}
