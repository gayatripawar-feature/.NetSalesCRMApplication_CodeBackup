using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Settings
{
    public class DownStreamApiSettings
    {
        public string Name { get; set; }
        public string BaseUrl { get; set; }
        public Dictionary<string, string> Endpoints { get; set; }
    }


}
