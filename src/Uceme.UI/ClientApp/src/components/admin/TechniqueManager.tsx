import * as React from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import SettingsContext from '../../SettingsContext';
import authService from '../api-authorization/AuthorizeService';
import TechniqueResponse from '../../library/TechniqueResponse';

export default function TechniqueManager(): React.ReactElement {
  const settings = React.useContext(SettingsContext);
  const [techniques, setTechniques] = React.useState<TechniqueResponse[]>([]);
  const [selected, setSelected] = React.useState<TechniqueResponse>();
  const [title, setTitle] = React.useState('');
  const [name, setName] = React.useState('');
  const [text, setText] = React.useState('');
  const [photo, setPhoto] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState('');

  const authHeaders = async (
    contentType = true
  ): Promise<Record<string, string>> => {
    const token = await authService.getAccessToken();
    return {
      ...(contentType ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const load = React.useCallback(async () => {
    try {
      const response = await fetch(
        `${settings.baseHref}api/technique/gettechniques`,
        { headers: await authHeaders(false) }
      );
      if (!response.ok) throw new Error();
      const data = await response.json();
      setTechniques(Array.isArray(data) ? data : []);
    } catch {
      setError('No se pudieron cargar las técnicas.');
    }
  }, [settings.baseHref]);

  React.useEffect(() => {
    if (settings.baseHref !== 'cargando...') load();
  }, [load, settings.baseHref]);

  const edit = (technique: TechniqueResponse) => {
    setSelected(technique);
    setTitle(technique.titulo ?? '');
    setName(technique.nombre ?? '');
    setText(technique.texto ?? '');
    setPhoto(technique.foto ?? '');
    setOpen(true);
  };

  const add = () => {
    setSelected(undefined);
    setTitle('');
    setName('');
    setText('');
    setPhoto('');
    setOpen(true);
  };

  const save = async () => {
    try {
      let response: Response;
      if (selected) {
        response = await fetch(`${settings.baseHref}api/technique/updatetech`, {
          method: 'PUT',
          headers: await authHeaders(),
          body: JSON.stringify({
            idTecnica: Number(selected.idTecnica),
            titulo: title,
            texto: text,
            foto: photo,
            nombre: name,
            fecha: selected.fecha,
          }),
        });
      } else {
        response = await fetch(`${settings.baseHref}api/technique/addtech`, {
          method: 'POST',
          headers: await authHeaders(),
          body: JSON.stringify({
            idTech: 0,
            titulo: title,
            texto: text,
            foto: photo,
            nombre: name,
          }),
        });
      }
      if (!response.ok) throw new Error();
      setOpen(false);
      await load();
    } catch {
      setError('No se pudo guardar la técnica.');
    }
  };

  const remove = async (id: string) => {
    try {
      const response = await fetch(
        `${settings.baseHref}api/technique/deletetechnique/${id}`,
        { method: 'DELETE', headers: await authHeaders(false) }
      );
      if (!response.ok) throw new Error();
      await load();
    } catch {
      setError('No se pudo eliminar la técnica.');
    }
  };

  const upload = async (file?: File) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const token = await authService.getAccessToken();
    const response = await fetch(
      `${settings.baseHref}api/technique/ontechuploadasync`,
      {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      }
    );
    if (response.ok) {
      const filename = await response.json();
      setPhoto(typeof filename === 'string' ? filename : String(filename));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-page-margin py-section">
      <div className="flex items-center justify-between mb-gutter-lg">
        <h1 className="font-headline text-headline-md">Gestión de técnicas</h1>
        <Button onClick={add}>Añadir técnica</Button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Nombre</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {techniques.map((technique) => (
              <tr key={technique.idTecnica}>
                <td>{technique.titulo}</td>
                <td>{technique.nombre}</td>
                <td>
                  <Button size="sm" onClick={() => edit(technique)}>
                    Editar
                  </Button>{' '}
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => remove(technique.idTecnica)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal show={open} onHide={() => setOpen(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selected ? 'Editar técnica' : 'Añadir técnica'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Título</Form.Label>
            <Form.Control
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Nombre</Form.Label>
            <Form.Control
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Texto</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </Form.Group>
          <Form.Group>
            <Form.Label>Imagen</Form.Label>
            <Form.Control
              type="file"
              accept="image/*"
              onChange={(event) =>
                upload((event.target as HTMLInputElement).files?.[0])
              }
            />
          </Form.Group>
          {photo && <div className="mt-2 font-body text-body-md">{photo}</div>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={save}>Guardar</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
