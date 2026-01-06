FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY API/API.csproj API/
COPY BL/BL.csproj BL/
COPY DAL/DAL.csproj DAL/
COPY EL/EL.csproj EL/
COPY DTO/DTO.csproj DTO/

RUN dotnet restore API/API.csproj
COPY . .
WORKDIR /src/API
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish ./

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://0.0.0.0:8081

EXPOSE 8081
ENTRYPOINT ["dotnet", "API.dll"]
