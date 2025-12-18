import { useState, useEffect } from 'react'

function App() {
  const [instruction, setInstruction] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/instruction`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des consignes')
        }
        return response.json()
      })
      .then((data) => {
        setInstruction(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  return (
    <div className="container">
      <h1>Consignes</h1>
      {loading && <p>Chargement...</p>}
      {error && <p className="error">Erreur : {error}</p>}
      {instruction && (
        <div className="instruction">
          <p>{instruction.message}</p>
        </div>
      )}
    </div>
  )
}

export default App
