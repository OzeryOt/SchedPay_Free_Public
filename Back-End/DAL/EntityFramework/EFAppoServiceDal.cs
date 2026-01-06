using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using EL.Concrete;

namespace DAL.EntityFramework
{
    public class EFAppoServiceDal : GenericRep<AppoService>, IAppoServiceDal
    {
        public EFAppoServiceDal(MainContext context) : base(context)
        {
        }
    }
}
