using Artemis.RealEstate.Sales.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface ILookupRepository
    {
        Task<List<Bank>> GetAll();
    }
}
