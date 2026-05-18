using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Models
{
    public class BlobStorageResponse
    {
        public Stream StreamData { get; set; }
        public string ContentType { get; set; }
    }
}
