using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace tsetRESTAPI.Migrations
{
    public partial class CompleteCommerce : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Hold the table lock through the migration transaction so a concurrent write
            // cannot introduce a price that would lose precision after this check.
            migrationBuilder.Sql("IF EXISTS (SELECT 1 FROM Items WITH (TABLOCKX, HOLDLOCK) WHERE Price IS NULL OR Price <= 0 OR TRY_CONVERT(decimal(18,2), Price) IS NULL OR TRY_CONVERT(decimal(18,2), Price) <= 0 OR CONVERT(float, TRY_CONVERT(decimal(18,2), Price)) <> Price) THROW 50000, 'Existing item prices cannot be converted to decimal(18,2) without loss.', 1;");

            migrationBuilder.DropForeignKey(name: "FK_OrderItems_Items_ItemId", table: "OrderItems");

            migrationBuilder.AlterColumn<decimal>(name: "Price", table: "Items", type: "decimal(18,2)",
                precision: 18, scale: 2, nullable: false, oldClrType: typeof(double), oldType: "float");

            migrationBuilder.AddColumn<int>(name: "Status", table: "Orders", type: "int", nullable: true);
            migrationBuilder.AddColumn<int>(name: "Quantity", table: "OrderItems", type: "int", nullable: true);
            migrationBuilder.AddColumn<string>(name: "ProductName", table: "OrderItems", type: "nvarchar(100)", maxLength: 100, nullable: true);

            migrationBuilder.AddForeignKey(name: "FK_OrderItems_Items_ItemId", table: "OrderItems", column: "ItemId",
                principalTable: "Items", principalColumn: "Id", onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(name: "FK_OrderItems_Items_ItemId", table: "OrderItems");
            migrationBuilder.DropColumn(name: "Status", table: "Orders");
            migrationBuilder.DropColumn(name: "Quantity", table: "OrderItems");
            migrationBuilder.DropColumn(name: "ProductName", table: "OrderItems");
            migrationBuilder.AlterColumn<double>(name: "Price", table: "Items", type: "float", nullable: false,
                oldClrType: typeof(decimal), oldType: "decimal(18,2)", oldPrecision: 18, oldScale: 2);
            migrationBuilder.AddForeignKey(name: "FK_OrderItems_Items_ItemId", table: "OrderItems", column: "ItemId",
                principalTable: "Items", principalColumn: "Id", onDelete: ReferentialAction.Cascade);
        }
    }
}
