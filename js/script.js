// Menu toggles
function toggleMenu(){
  document.getElementById('navLinks').classList.toggle('open');
}

function closeMenu(){
  document.getElementById('navLinks').classList.remove('open');
}

// Form handling
// Configuration: set to true and provide EmailJS credentials to enable client-side email sending
const USE_EMAILJS = false; // change to true after configuring EmailJS (see comments below)

// If you enable EmailJS, include their SDK in the head of index.html:
// <script type="text/javascript" src="https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js"></script>
// and initialize: emailjs.init('YOUR_USER_ID');
// Then set SERVICE_ID and TEMPLATE_ID below and change USE_EMAILJS to true.
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

function buildEmailBody(data){
  return (
    'Nombre: ' + data.name + '\n' +
    'Contacto: ' + data.contact + '\n' +
    'Servicio solicitado: ' + data.service + '\n' +
    'Fecha: ' + (data.date || 'No especificada') + '\n' +
    'Ciudad/lugar: ' + (data.place || 'No especificado') + '\n\n' +
    'Mensaje:\n' + (data.message || '-')
  );
}

function sendViaMailto(data){
  const to = 'Mbcconocimientoatuservicio@gmail.com';
  const subject = encodeURIComponent('Nueva solicitud de booking - ' + (data.name || 'Sin nombre'));
  const body = encodeURIComponent(buildEmailBody(data));
  // Use window.open to avoid blocking in some browsers
  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  const status = document.getElementById('formStatus');
  status.textContent = 'Abriendo tu cliente de correo con la solicitud lista para enviar...';
  status.classList.add('ok');
}

async function sendViaEmailJS(data){
  // Requires EmailJS setup. This is a template showing how to call EmailJS.
  // Replace SERVICE_ID and TEMPLATE_ID and make sure emailjs.init(USER_ID) ran in index.html
  try{
    const templateParams = {
      subject: 'Nueva solicitud de booking - ' + (data.name || 'Sin nombre'),
      to_email: 'Mbcconocimientoatuservicio@gmail.com',
      from_name: data.name,
      contact: data.contact,
      service: data.service,
      date: data.date || 'No especificada',
      place: data.place || 'No especificado',
      message: data.message || '-'
    };
    // emailjs.send returns a promise
    const res = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
    const status = document.getElementById('formStatus');
    status.textContent = 'Solicitud enviada correctamente. Gracias.';
    status.classList.add('ok');
    return res;
  }catch(err){
    const status = document.getElementById('formStatus');
    status.textContent = 'Error enviando el formulario con EmailJS. Reintentá o usa el correo manual.';
    status.classList.remove('ok');
    console.error(err);
    throw err;
  }
}

document.getElementById('bookingForm').addEventListener('submit', function(e){
  e.preventDefault();
  const data = {
    name: document.getElementById('name').value.trim(),
    contact: document.getElementById('contact').value.trim(),
    service: document.getElementById('service').value,
    date: document.getElementById('date').value,
    place: document.getElementById('place').value.trim(),
    message: document.getElementById('message').value.trim()
  };

  // Basic validation
  if(!data.name || !data.contact || !data.service){
    const status = document.getElementById('formStatus');
    status.textContent = 'Por favor completa los campos: nombre, contacto y tipo de servicio.';
    status.classList.remove('ok');
    return;
  }

  // Choose sending method
  if(USE_EMAILJS){
    // send with EmailJS
    sendViaEmailJS(data).catch(()=>{
      // fallback to mailto if EmailJS fails
      sendViaMailto(data);
    });
  }else{
    // fallback: open user's mail client
    sendViaMailto(data);
  }
});
