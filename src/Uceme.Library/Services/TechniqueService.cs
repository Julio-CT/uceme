using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using Microsoft.Extensions.Logging;
using Uceme.Model.Data;
using Uceme.Model.DataContracts;
using Uceme.Model.Models;

namespace Uceme.Library.Services;

public class TechniqueService : ITechniqueService
{
    private readonly ILogger<TechniqueService> logger;
    private readonly ApplicationDbContext context;

    public TechniqueService(ILogger<TechniqueService> logger, IApplicationDbContext context)
    {
        this.logger = logger ?? throw new ArgumentNullException(nameof(logger));
        this.context = (ApplicationDbContext)context ?? throw new ArgumentNullException(nameof(context));
    }

    public IEnumerable<Tecnica> GetTechniques()
    {
        return this.ExecuteWithDataExceptionHandling(
            () => this.context.Tecnica,
            "Error retrieving Techniques");
    }

    public Tecnica GetTechnique(int techniqueId)
    {
        return this.ExecuteWithDataExceptionHandling(
            () => this.context.Tecnica.First(x => x.idTecnica == techniqueId),
            "Error retrieving Techniques");
    }

    public bool DeleteTechnique(int techId)
    {
        return this.ExecuteWithDataExceptionHandling(
            () =>
            {
                var technique = this.context.Tecnica.FirstOrDefault(x => x.idTecnica == techId);
                if (technique == null)
                {
                    return false;
                }

                this.context.Tecnica.Remove(technique);
                this.context.SaveChanges();
                return true;
            },
            "Error deleting Technique");
    }

    public Tecnica UpdateTechnique(Tecnica post)
    {
        return this.ExecuteWithDataExceptionHandling(
            () =>
            {
                var technique = this.context.Tecnica.FirstOrDefault(x => x.idTecnica == post.idTecnica);
                if (technique == null)
                {
                    throw new KeyNotFoundException();
                }

                technique.titulo = post.titulo;
                technique.fecha = post.fecha;
                technique.foto = post.foto;
                technique.texto = post.texto;
                technique.nombre = post.nombre;
                this.context.SaveChanges();
                return technique;
            },
            "Error updating Technique");
    }

    public bool UpdateTechnique(TechniqueRequest postRequest)
    {
        return this.ExecuteWithDataExceptionHandling(
            () =>
            {
                var technique = this.context.Tecnica.FirstOrDefault(x => x.idTecnica == postRequest.IdTech);
                if (technique == null)
                {
                    return false;
                }

                technique.titulo = postRequest.Titulo ?? technique.titulo;
                technique.texto = postRequest.Texto ?? technique.texto;
                technique.foto = postRequest.Foto ?? technique.foto;
                if (!string.IsNullOrWhiteSpace(postRequest.Fecha)
                    && DateTime.TryParse(postRequest.Fecha, out var date))
                {
                    technique.fecha = date;
                }

                this.context.SaveChanges();
                return true;
            },
            "Error updating Technique");
    }

    public bool AddTechnique(TechniqueRequest postRequest)
    {
        return this.ExecuteWithDataExceptionHandling(
            () =>
            {
                var technique = new Tecnica
                {
                    titulo = postRequest.Titulo ?? string.Empty,
                    texto = postRequest.Texto ?? string.Empty,
                    foto = postRequest.Foto ?? string.Empty,
                    nombre = postRequest.Titulo ?? string.Empty,
                    fecha = DateTime.Now,
                };
                if (!string.IsNullOrWhiteSpace(postRequest.Fecha)
                    && DateTime.TryParse(postRequest.Fecha, out var date))
                {
                    technique.fecha = date;
                }

                this.context.Tecnica.Add(technique);
                this.context.SaveChanges();
                return true;
            },
            "Error adding Technique");
    }

    public string GetNextTechImage()
    {
        return this.ExecuteWithDataExceptionHandling(
            () =>
            {
                var nextId = this.context.Tecnica
                    .Select(x => (int?)x.idTecnica)
                    .Max() ?? 0;
                return (nextId + 1).ToString(System.Globalization.CultureInfo.InvariantCulture);
            },
            "Error retrieving next Technique image id");
    }

    private T ExecuteWithDataExceptionHandling<T>(Func<T> func, string errorMessage)
    {
        try
        {
            return func();
        }
        catch (Exception e)
        {
            this.logger.LogError("{ErrorMessage} {EMessage}", errorMessage, e.Message);
            throw new DataException(errorMessage, e);
        }
    }
}
