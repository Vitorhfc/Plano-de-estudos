/**
 * Regrava um EPUB da biblioteca (mesmo arquivo e mesmo ID).
 * Requer o serviço avançado "Drive API" (Editor > Serviços > + > Drive API).
 */
function epubAtualizar_(fileId, base64) {
  var pais = DriveApp.getFileById(fileId).getParents();
  var permitido = false;
  while (pais.hasNext()) {
    if (pais.next().getName() === 'Biblioteca EPUB - Plano de Estudos') permitido = true;
  }
  if (!permitido) throw new Error('Arquivo fora da biblioteca.');
  var bytes = Utilities.base64Decode(base64);
  if (bytes.length > 15 * 1024 * 1024) throw new Error('EPUB maior que 15 MB.');
  Drive.Files.update({}, fileId, Utilities.newBlob(bytes, 'application/epub+zip'));
  return { id: fileId };
}
