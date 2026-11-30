import { useCart } from "../context/useCart"

export function Cart() {
  const { cartCounter, removeFromCart } = useCart()

  const totalCarrito = cartCounter.reduce(
    (acc, item) => acc + item.count * item.price,
    0
  )

  const isCartEmpty = cartCounter.length === 0

  const enviarPedido = () => {
    const numero = "584261854893"

    const detalle = cartCounter.map(
        (item) =>`• ${item.name} x${item.count} - $${item.price * item.count}`)
      .join("\n")

    const mensaje = `Hola, quiero hacer el siguiente pedido:\n\n${detalle}\n\nTotal a pagar: $${totalCarrito}`

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`

    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="container mt-4">
      <h2>Carrito de Compras</h2>

      {isCartEmpty ? (
        <p>Tu carrito está vacío</p>
      ) : (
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
          </tfoot>
        </table>
      )}

      {!isCartEmpty && (
        <button className="btn btn-success mt-2" onClick={enviarPedido}>
          Finalizar Compra por WhatsApp
        </button>
      )}
    </div>
  )
}
