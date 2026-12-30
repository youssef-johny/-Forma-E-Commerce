using TestRESTAPI.Data.Models;
using tsetRESTAPI.Models;

var tests = new (string Name, Action Run)[]
{
    ("Reject missing quantities on new orders", () => Check(OrderRules.ValidateLines([new() { itemsId = 1, quantity = null }]) is not null)),
    ("Leave legacy totals unknown", () => Check(OrderRules.CalculateTotal([new() { price = 10m, quantity = null }]) is null)),
    ("Initialize legacy status explicitly", () => Check(OrderRules.CanTransition(null, OrderStatus.Pending) && !OrderRules.CanTransition(null, OrderStatus.Delivered))),
    ("Reject empty orders", () => Check(OrderRules.ValidateLines([]) is not null)),
    ("Reject duplicate products", () => Check(OrderRules.ValidateLines([new() { itemsId = 1 }, new() { itemsId = 1 }]) is not null)),
    ("Reject invalid quantities", () => Check(OrderRules.ValidateLines([new() { itemsId = 1, quantity = 0 }]) is not null)),
    ("Accept multiple products", () => Check(OrderRules.ValidateLines([new() { itemsId = 1, quantity = 2 }, new() { itemsId = 2 }]) is null)),
    ("Calculate decimal totals", () => Check(OrderRules.CalculateTotal([new() { price = 0.10m, quantity = 3 }, new() { price = 1.25m, quantity = 2 }]) == 2.80m)),
    ("Allow status progression", () => Check(OrderRules.CanTransition(OrderStatus.Confirmed, OrderStatus.Shipped))),
    ("Reject invalid status progression", () => Check(!OrderRules.CanTransition(OrderStatus.Delivered, OrderStatus.Pending))),
    ("Allow repeated status", () => Check(OrderRules.CanTransition(OrderStatus.Pending, OrderStatus.Pending)))
};
var failed = 0;
foreach (var test in tests)
{
    try { test.Run(); Console.WriteLine($"PASS {test.Name}"); }
    catch (Exception ex) { failed++; Console.WriteLine($"FAIL {test.Name}: {ex.Message}"); }
}
Console.WriteLine($"{tests.Length - failed}/{tests.Length} passed");
return failed == 0 ? 0 : 1;

static void Check(bool condition)
{
    if (!condition) throw new InvalidOperationException("Assertion failed.");
}
