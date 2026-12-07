using System;
using Microsoft.AspNetCore.Http;
using System.Threading.Tasks;
using Backend.Subscription;

namespace ECommerceRealtime.Api.Subscription.Middleware;

public static class DatabaseSubscriptionMiddleware
{
    public static void UseDatabaseSubscription<T>(this IApplicationBuilder app, string tableName) where T : class, IDatabaseSubscription
    {
        var subscription = app.ApplicationServices.GetRequiredService<T>();
        subscription.Configure(tableName);
    }

}
