using API.Bootstrap;
using API.Middlewares;
using API.Services;
using BL.Configuration;
using DAL.Configuration;
using DAL.Services;
using EL.Helpers;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc.Authorization;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using System.Globalization;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

#region MVC & Authorization

builder.Services.AddControllers(options =>
{
    var authorizationPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();

    options.Filters.Add(new AuthorizeFilter(authorizationPolicy));
});

#endregion

#region Localization

builder.Services.AddLocalization(options =>
{
    options.ResourcesPath = "";
});

builder.Services.AddSingleton<IResourceLocalizer, ResourceLocalizer>();

var supportedCultures = new[]
{
    new CultureInfo("en-US"),
    new CultureInfo("tr-TR")
};

var defaultCulture = builder.Configuration["Localization:DefaultCulture"] ?? "en-US";

builder.Services.Configure<RequestLocalizationOptions>(options =>
{
    options.DefaultRequestCulture = new RequestCulture(defaultCulture);

    options.SupportedCultures = supportedCultures;
    options.SupportedUICultures = supportedCultures;

    options.FallBackToParentCultures = true;
    options.FallBackToParentUICultures = true;

    options.RequestCultureProviders =
    [
        new AcceptLanguageHeaderRequestCultureProvider()
    ];
});

#endregion

#region Time & Infrastructure Services

builder.Services.Configure<TimeOptions>(builder.Configuration.GetSection("Time"));

builder.Services.AddSingleton<ITimeZoneProvider, TimeZoneProvider>();
builder.Services.AddScoped<IAppTimeProvider, AppTimeProvider>();
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();

#endregion

#region Data & Business Layers

builder.Services.AddMainDb(builder.Configuration, builder.Environment);
builder.Services.AddDataAccessLayer();
builder.Services.AddBusinessLayer();

builder.Services.AddScoped<DbBootstrapper>();
builder.Services.AddScoped<UserMiddleware>();

#endregion

#region Authentication (JWT)

var jwtSection = builder.Configuration.GetSection("Jwt");
var signingKey = Encoding.UTF8.GetBytes(jwtSection["Secret"]!);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = builder.Environment.IsProduction();
        options.SaveToken = false;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtSection["Issuer"],

            ValidateAudience = true,
            ValidAudience = jwtSection["Audience"],

            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(signingKey),

            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30)
        };
    });

#endregion

#region Swagger

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.CustomSchemaIds(type => SwaggerSchemaStrategy.GetSchemaId(type));

    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "SchedPay_Free",
        Version = "v1",
        Description = "SchedPay API with JWT Authentication"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header
    });

    options.AddSecurityRequirement(document =>
        new()
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = []
        });
});

#endregion

#region CORS & Security Headers

builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultPolicy", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
    options.IncludeSubDomains = true;
    options.Preload = true;
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownProxies.Clear();
});

#endregion

var app = builder.Build();

#region Forwarded Headers

app.UseForwardedHeaders();

#endregion

#region Global Culture

var defaultCultureInfo = new CultureInfo(defaultCulture);

CultureInfo.DefaultThreadCurrentCulture = defaultCultureInfo;
CultureInfo.DefaultThreadCurrentUICulture = defaultCultureInfo;

#endregion

#region Database Bootstrap (Auto Migrate, No Seed)

var autoMigrate = builder.Configuration.GetValue("Database:AutoMigrate", true);

if (autoMigrate)
{
    await using var scope = app.Services.CreateAsyncScope();
    var bootstrapper = scope.ServiceProvider.GetRequiredService<DbBootstrapper>();
    await bootstrapper.MigrateAsync(CancellationToken.None);
}

#endregion

#region Middleware Pipeline and App Setup

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "SchedPay API V1");
    options.RoutePrefix = string.Empty;
    options.DocumentTitle = "SchedPay API Documentation";
});

if (app.Environment.IsProduction())
    app.UseHsts();

var enableHttpsRedirection = builder.Configuration.GetValue("Security:EnableHttpsRedirection", false);

if (enableHttpsRedirection)
    app.UseHttpsRedirection();

app.UseCors("DefaultPolicy");

var localizationOptions = app.Services.GetRequiredService<IOptions<RequestLocalizationOptions>>().Value;
app.UseRequestLocalization(localizationOptions);

app.Use(async (context, next) =>
{
    var requestCulture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.Culture;
    if (requestCulture != null && supportedCultures.Any(c => c.Name == requestCulture.Name))
    {
        CultureInfo.DefaultThreadCurrentCulture = requestCulture;
        CultureInfo.DefaultThreadCurrentUICulture = requestCulture;
    }

    await next();
});

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

#endregion

app.Run();
