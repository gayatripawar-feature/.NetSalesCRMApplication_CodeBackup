using Artemis.RealEstate.Sales.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface ILookupService
    {
        Task<List<Bank>> GetAllBanksAsync();
    }
}
