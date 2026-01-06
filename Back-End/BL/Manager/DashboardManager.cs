using BL.Abstract;
using DAL.Abstract;
using DTO.Models;

namespace BL.Manager
{
    public class DashboardManager : IDashboardService
    {
        private readonly IDashboardDal _dashboardDal;

        public DashboardManager(IDashboardDal dashboardDal)
        {
            _dashboardDal = dashboardDal;
        }

        public Task<SuccessModel> CreateAsync(ListModel.DashboardCardDto entity, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<IEnumerable<ListModel.DashboardCardDto>> GetAllAsync(CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<ListModel.DashboardCardDto?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<SuccessModel> UpdateAsync(Guid key, ListModel.DashboardCardDto entity, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<SuccessModel> GetDashboardList(CancellationToken ct = default)
            => _dashboardDal.GetDashboardList(ct);
    }
}
