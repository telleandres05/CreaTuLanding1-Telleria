import { serverTimestamp } from "firebase/firestore"
import Swal from "sweetalert2"
import { useNavigate } from "react-router"
import { useCart } from "../context/useCart"
import { clientOrder } from "../firebase/gdb"
import { useTasaDolar, formatBs } from "../hooks/useTasaDolar"
import { TasaDolar } from "./tasaDolar"

const WHATSAPP_NUMBER = "584261854893"

const showAlert = (type, title, text) => Swal.fire({ icon: type, title, text })
const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email)
const isValidPhone = (phone) => /^\+?\d+$/.test(phone)

const Field = ({ label, name, type, placeholder }) => (
  <div className="mb-2">
    <label htmlFor={name} className="form-label">{label}</label>
    <input
      type={type}
      id={name}
      name={name}
      placeholder={placeholder}
      required
      className="form-control"
    />
  </div>
)

export function Cart() {
  const { cartCounter, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()
  const { tasa, loading, error } = useTasaDolar()

  const totalCarrito = cartCounter.reduce(
    (acc, item) => acc + item.count * item.price,
    0
  )

  const totalBs = tasa ? totalCarrito * tasa : null
  const isCartEmpty = cartCounter.length === 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = new FormData(e.target)

    const name = data.get("name").trim()
    const email = data.get("email").trim()
    const phone = data.get("phone").trim()

    if (!name || !isValidEmail(email) || !isValidPhone(phone)) {
      return showAlert(
        "error",
        "Datos inválidos",
        "Por favor completa todos los campos correctamente."
      )
    }

    // El mensaje antes de vaciar el carrito
    const detalle = cartCounter
      .map((item) => `• ${item.name} x${item.count} - $${item.price * item.count}`)
      .join("\n")

    try {
      const orderId = await clientOrder({
        name,
        email,
        phone,
        items: cartCounter,
        total: totalCarrito,
        tasaDolar: tasa,
        totalBs,
        time: serverTimestamp(),
      })

      const mensaje =
        `Hola, soy ${name}.` +
        (orderId ? ` Pedido #${orderId}` : "") +
        `\n\n${detalle}\n\nTotal a pagar: $${totalCarrito}` +
        (totalBs !== null
          ? `\nTotal en Bs: Bs. ${formatBs(totalBs)}`
          : "")

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`

      clearCart()

      await Swal.fire({
        icon: "success",
        title: "¡Orden registrada!",
        text: "Pulsa el botón para enviar tu pedido por WhatsApp. Para evitar errores, NO modifiques el mensaje.",
        confirmButtonText: "Enviar por WhatsApp",
        allowOutsideClick: false,
        allowEscapeKey: false,
        preConfirm: () => {
          window.open(url, "_blank", "noopener,noreferrer")
        },
      })

      navigate("/")
    } catch (error) {
      console.error(error)
      showAlert("error", "Error al procesar", "Ocurrió un problema al enviar tu pedido.")
    }
  }

  return (
    <div className="container mt-4">
      <h2>Carrito de Compras</h2>

      {isCartEmpty ? (
        <p>Tu carrito está vacío</p>
      ) : (
        <>
          <TasaDolar tasa={tasa} loading={loading} error={error} />

          <table className="table table-striped">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Unitario</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cartCounter.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.count}</td>
                  <td>${item.price}</td>
                  <td>${item.price * item.count}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" className="text-end">
                  <strong>Total a pagar:</strong>
                </td>
                <td>
                  <strong>${totalCarrito}</strong>
                </td>
                <td></td>
              </tr>
              {totalBs !== null && (
                <tr>
                  <td colSpan="3" className="text-end">
                    <strong>Total en Bs:</strong>
                  </td>
                  <td>
                    <strong>Bs. {formatBs(totalBs)}</strong>
                  </td>
                  <td></td>
                </tr>
              )}
            </tfoot>
          </table>

          <form className="checkout-form mt-3" onSubmit={handleSubmit} noValidate>
            <Field label="Nombre" name="name" type="text" placeholder="Jhon Doe" />
            <Field label="Correo electrónico" name="email" type="email" placeholder="jhondoe@email.com" />
            <Field label="Teléfono" name="phone" type="tel" placeholder="+123456789" />
            <button type="submit" className="btn btn-success mt-2">
              Finalizar Compra
            </button>
          </form>
        </>
      )}
    </div>
  )
}