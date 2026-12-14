# InventarisKu — Angular frontend + ASP.NET Core Web API dalam satu container
FROM node:20-alpine AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npx ng build

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS backend
WORKDIR /src/backend
COPY backend/ ./
RUN rm -f nuget.config && dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=backend /app ./
COPY --from=frontend /src/frontend/dist/inventarisku-frontend/browser ./wwwroot
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "InventarisKu.Api.dll"]
