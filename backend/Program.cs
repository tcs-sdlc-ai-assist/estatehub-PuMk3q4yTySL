using EstateHub.Infrastructure;
using EstateHub.Services;
using EstateHub.Middleware;
using EstateHub.Endpoints;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 1. Register MongoDB
builder.Services.AddMongoDb(builder.Configuration);

// 2. Register all services (Scoped)
builder.Services.AddScoped<IListingService, ListingService>();
builder.Services.AddScoped<IMediaService, MediaService>();
builder.Services.AddScoped<ISavedSearchService, SavedSearchService>();
builder.Services.AddScoped<IAgentService, AgentService>();
builder.Services.AddScoped<IBrokerageService, BrokerageService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IAuditService, AuditService>();
builder.Services.AddScoped<ILeadService, LeadService>();
builder.Services.AddScoped<IViewingService, ViewingService>();
builder.Services.AddScoped<ICalendarService, CalendarService>();

// 3. Configure JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "default-dev-secret-change-in-production";
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
    });
builder.Services.AddAuthorization();

// 4. Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "EstateHub API", Version = "v1" });
});

// 5. CORS
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173" };
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// 6. Middleware pipeline (ORDER MATTERS)
app.UseMiddleware<ExceptionHandlerMiddleware>();
app.UseMiddleware<RateLimitMiddleware>();
app.UseCors();
app.UseMiddleware<JwtAuthMiddleware>();
app.UseMiddleware<AuditMiddleware>();

// 7. Swagger (dev only)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 8. Map all endpoint groups
app.MapListingEndpoints();
app.MapMediaEndpoints();
app.MapLeadEndpoints();
app.MapViewingEndpoints();
app.MapCalendarEndpoints();
app.MapHealthEndpoints();
app.MapSavedSearchEndpoints();

// 9. Initialize MongoDB indexes on startup
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<MongoDbContext>();
    await MongoDbIndexInitializer.InitializeIndexesAsync(context);
}

app.Run();
