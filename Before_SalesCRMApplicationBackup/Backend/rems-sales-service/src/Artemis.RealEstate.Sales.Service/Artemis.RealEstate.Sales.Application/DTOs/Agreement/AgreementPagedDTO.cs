

namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
    public class AgreementPagedDTO
    {
        public int TotalRecords { get; set; }
        public List<AgreementDTO> PagedRecords { get; set; } = new List<AgreementDTO>();
    }
}
