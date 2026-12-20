using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Uceme.UI.Data.Migrations;

public partial class AddBlogAiGeneratedFlag : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        if (migrationBuilder is null)
        {
            throw new ArgumentNullException(nameof(migrationBuilder));
        }

        migrationBuilder.AddColumn<bool>(
            name: "generadoPorIA",
            table: "Blog",
            schema: "dbo",
            type: "bit",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        if (migrationBuilder is null)
        {
            throw new ArgumentNullException(nameof(migrationBuilder));
        }

        migrationBuilder.DropColumn(
            name: "generadoPorIA",
            table: "Blog",
            schema: "dbo");
    }
}
