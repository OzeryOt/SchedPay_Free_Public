using DAL.Services;
using DTO.Models;

namespace DAL.Abstract
{
    public interface IDashboardDal : IGenericDal<ListModel.DashboardCardDto>
    {
        Task<SuccessModel> GetDashboardList(CancellationToken ct = default);
    }
}
