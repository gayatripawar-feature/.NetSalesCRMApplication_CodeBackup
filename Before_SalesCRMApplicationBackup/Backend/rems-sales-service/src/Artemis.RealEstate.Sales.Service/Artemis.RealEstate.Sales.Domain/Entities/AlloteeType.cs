using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class AlloteeType
    {
        public int Id { get; set; }
        public string TypeName { get; set; }
        public ICollection<Allotee> Allotees { get; set; }
    }

}
