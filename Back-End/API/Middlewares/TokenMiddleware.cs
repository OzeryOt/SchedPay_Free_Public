using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace API.Middlewares
{
    public class TokenMiddleware : ActionFilterAttribute
    {
        private readonly static string _expectedPass = "4EUT58h81ymfjMjp5PXoH0odgSSlhR43307wudp4kj9b6FI3SW6bT29pTarE1m2U";

        public override void OnActionExecuting(ActionExecutingContext context)
        {
            if (context.HttpContext.Request.Headers.TryGetValue("x-secret-pass", out var secretPassHeader))
            {
                if (secretPassHeader == _expectedPass)
                {
                    base.OnActionExecuting(context);
                    return;
                }
            }

            context.Result = new BadRequestObjectResult(new { message = "Invalid or missing secret pass." });
        }
    }
}
