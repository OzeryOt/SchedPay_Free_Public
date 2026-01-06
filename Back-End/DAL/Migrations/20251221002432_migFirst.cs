using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DAL.Migrations
{
    /// <inheritdoc />
    public partial class migFirst : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Customers",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Surname = table.Column<string>(type: "TEXT", nullable: false),
                    Phone = table.Column<string>(type: "TEXT", nullable: false),
                    Email = table.Column<string>(type: "TEXT", nullable: true),
                    IsCompany = table.Column<bool>(type: "INTEGER", nullable: false),
                    CompanyName = table.Column<string>(type: "TEXT", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Customers", x => x.Key);
                });

            migrationBuilder.CreateTable(
                name: "Services",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Amount = table.Column<decimal>(type: "TEXT", nullable: false),
                    Note = table.Column<string>(type: "TEXT", nullable: true),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Services", x => x.Key);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Surname = table.Column<string>(type: "TEXT", nullable: false),
                    Email = table.Column<string>(type: "TEXT", nullable: false),
                    PasswordHash = table.Column<string>(type: "TEXT", nullable: false),
                    PasswordSalt = table.Column<string>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Key);
                });

            migrationBuilder.CreateTable(
                name: "Appointments",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    CustomerKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    AppointmentDate = table.Column<DateTime>(type: "TEXT", nullable: false),
                    Note = table.Column<string>(type: "TEXT", nullable: true),
                    IsAddedSell = table.Column<bool>(type: "INTEGER", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Appointments", x => x.Key);
                    table.ForeignKey(
                        name: "FK_Appointments_Customers_CustomerKey",
                        column: x => x.CustomerKey,
                        principalTable: "Customers",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AppoServices",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    AppointmentKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    ServiceKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    Count = table.Column<int>(type: "INTEGER", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "TEXT", nullable: false),
                    TotalPrice = table.Column<decimal>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppoServices", x => x.Key);
                    table.ForeignKey(
                        name: "FK_AppoServices_Appointments_AppointmentKey",
                        column: x => x.AppointmentKey,
                        principalTable: "Appointments",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AppoServices_Services_ServiceKey",
                        column: x => x.ServiceKey,
                        principalTable: "Services",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Sales",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    CustomerKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    AppointmentKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    FirstPayment = table.Column<decimal>(type: "TEXT", nullable: false),
                    TotalAmount = table.Column<decimal>(type: "TEXT", nullable: false),
                    SystemTotalAmount = table.Column<decimal>(type: "TEXT", nullable: false),
                    InstallmentCount = table.Column<int>(type: "INTEGER", nullable: false),
                    IsFullyPaid = table.Column<bool>(type: "INTEGER", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sales", x => x.Key);
                    table.ForeignKey(
                        name: "FK_Sales_Appointments_AppointmentKey",
                        column: x => x.AppointmentKey,
                        principalTable: "Appointments",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Sales_Customers_CustomerKey",
                        column: x => x.CustomerKey,
                        principalTable: "Customers",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Installments",
                columns: table => new
                {
                    Key = table.Column<Guid>(type: "TEXT", nullable: false),
                    SaleKey = table.Column<Guid>(type: "TEXT", nullable: false),
                    InstallmentNo = table.Column<int>(type: "INTEGER", nullable: false),
                    Amount = table.Column<decimal>(type: "TEXT", nullable: false),
                    PayableDate = table.Column<DateTime>(type: "TEXT", nullable: false),
                    PaymentDate = table.Column<DateTime>(type: "TEXT", nullable: true),
                    IsPaid = table.Column<bool>(type: "INTEGER", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Installments", x => x.Key);
                    table.ForeignKey(
                        name: "FK_Installments_Sales_SaleKey",
                        column: x => x.SaleKey,
                        principalTable: "Sales",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Appointments_AppointmentDate",
                table: "Appointments",
                column: "AppointmentDate");

            migrationBuilder.CreateIndex(
                name: "IX_Appointments_CustomerKey",
                table: "Appointments",
                column: "CustomerKey");

            migrationBuilder.CreateIndex(
                name: "IX_Appointments_CustomerKey_AppointmentDate",
                table: "Appointments",
                columns: new[] { "CustomerKey", "AppointmentDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Appointments_IsAddedSell",
                table: "Appointments",
                column: "IsAddedSell");

            migrationBuilder.CreateIndex(
                name: "IX_AppoServices_AppointmentKey_ServiceKey",
                table: "AppoServices",
                columns: new[] { "AppointmentKey", "ServiceKey" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppoServices_CreatedAt",
                table: "AppoServices",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_AppoServices_CreatedAt_ServiceKey",
                table: "AppoServices",
                columns: new[] { "CreatedAt", "ServiceKey" });

            migrationBuilder.CreateIndex(
                name: "IX_AppoServices_ServiceKey",
                table: "AppoServices",
                column: "ServiceKey");

            migrationBuilder.CreateIndex(
                name: "IX_Customers_Phone",
                table: "Customers",
                column: "Phone",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Installments_IsPaid_PayableDate",
                table: "Installments",
                columns: new[] { "IsPaid", "PayableDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Installments_IsPaid_PaymentDate",
                table: "Installments",
                columns: new[] { "IsPaid", "PaymentDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Installments_SaleKey",
                table: "Installments",
                column: "SaleKey");

            migrationBuilder.CreateIndex(
                name: "IX_Installments_SaleKey_InstallmentNo",
                table: "Installments",
                columns: new[] { "SaleKey", "InstallmentNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Installments_SaleKey_IsPaid_InstallmentNo",
                table: "Installments",
                columns: new[] { "SaleKey", "IsPaid", "InstallmentNo" });

            migrationBuilder.CreateIndex(
                name: "IX_Sales_AppointmentKey",
                table: "Sales",
                column: "AppointmentKey",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Sales_CustomerKey",
                table: "Sales",
                column: "CustomerKey");

            migrationBuilder.CreateIndex(
                name: "IX_Services_IsActive",
                table: "Services",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Services_Name",
                table: "Services",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppoServices");

            migrationBuilder.DropTable(
                name: "Installments");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Services");

            migrationBuilder.DropTable(
                name: "Sales");

            migrationBuilder.DropTable(
                name: "Appointments");

            migrationBuilder.DropTable(
                name: "Customers");
        }
    }
}
