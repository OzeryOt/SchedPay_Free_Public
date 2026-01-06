using DAL.Resources;
using Microsoft.Extensions.Localization;

namespace DAL.Services
{
    public interface IResourceLocalizer
    {
        string Localize(string key);
    }

    public sealed class ResourceLocalizer : IResourceLocalizer
    {
        private readonly IStringLocalizer<Messages> _localizer;

        public ResourceLocalizer(IStringLocalizer<Messages> localizer)
        {
            _localizer = localizer;
        }

        public string Localize(string key)
        {
            var value = _localizer[key];
            return value.ResourceNotFound ? key : value.Value;
        }
    }
}
