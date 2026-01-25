'use client'

/**
 * PAGE DE TEST SUPABASE
 * 
 * Cette page permet de vérifier que Supabase est correctement configuré
 * Créez cette page dans app/test-supabase/page.tsx
 */

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  useDepartments, 
  usePrograms, 
  useCourses,
  useClassrooms,
  useTimeSlots,
  useCurrentAcademicYear 
} from '@/hooks/use-supabase'

export default function TestSupabasePage() {
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking')
  const [error, setError] = useState<string | null>(null)

  // Test de connexion
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { data, error } = await supabase.from('departments').select('count')
        
        if (error) throw error
        
        setConnectionStatus('connected')
      } catch (err) {
        console.error('Connection error:', err)
        setConnectionStatus('error')
        setError(err instanceof Error ? err.message : 'Unknown error')
      }
    }

    checkConnection()
  }, [])

  // Charger les données
  const { data: departments, loading: loadingDept } = useDepartments()
  const { data: programs, loading: loadingProg } = usePrograms()
  const { data: courses, loading: loadingCourses } = useCourses()
  const { data: classrooms, loading: loadingClass } = useClassrooms()
  const { data: timeSlots, loading: loadingSlots } = useTimeSlots()
  const { data: academicYear, loading: loadingYear } = useCurrentAcademicYear()

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">🧪 Test de Configuration Supabase</h1>

      {/* Statut de connexion */}
      <div className="mb-8 p-4 rounded-lg border">
        <h2 className="text-xl font-semibold mb-2">Statut de Connexion</h2>
        <div className="flex items-center gap-2">
          {connectionStatus === 'checking' && (
            <>
              <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
              <span>Vérification de la connexion...</span>
            </>
          )}
          {connectionStatus === 'connected' && (
            <>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-green-600 font-semibold">✓ Connecté à Supabase</span>
            </>
          )}
          {connectionStatus === 'error' && (
            <>
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-red-600 font-semibold">✗ Erreur de connexion</span>
              {error && <span className="text-sm text-red-500">({error})</span>}
            </>
          )}
        </div>
      </div>

      {/* Configuration */}
      <div className="mb-8 p-4 rounded-lg border bg-gray-50">
        <h2 className="text-xl font-semibold mb-2">⚙️ Configuration</h2>
        <div className="space-y-1 text-sm">
          <p>
            <strong>URL:</strong>{' '}
            {process.env.NEXT_PUBLIC_SUPABASE_URL 
              ? '✓ Configurée' 
              : '✗ Non configurée'}
          </p>
          <p>
            <strong>Anon Key:</strong>{' '}
            {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
              ? '✓ Configurée' 
              : '✗ Non configurée'}
          </p>
        </div>
      </div>

      {/* Année académique */}
      <div className="mb-8 p-4 rounded-lg border">
        <h2 className="text-xl font-semibold mb-2">📅 Année Académique Actuelle</h2>
        {loadingYear ? (
          <p className="text-gray-500">Chargement...</p>
        ) : academicYear ? (
          <div className="bg-blue-50 p-3 rounded">
            <p className="font-semibold text-blue-900">{academicYear.year_label}</p>
            <p className="text-sm text-blue-700">
              Du {new Date(academicYear.start_date).toLocaleDateString('fr-FR')} 
              {' au '}
              {new Date(academicYear.end_date).toLocaleDateString('fr-FR')}
            </p>
          </div>
        ) : (
          <p className="text-red-500">Aucune année académique active</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Départements */}
        <div className="p-4 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">🏛️ Départements ({departments?.length || 0})</h2>
          {loadingDept ? (
            <p className="text-gray-500">Chargement...</p>
          ) : (
            <ul className="space-y-2">
              {departments?.map((dept) => (
                <li key={dept.id} className="p-2 bg-gray-50 rounded">
                  <strong>{dept.code}</strong> - {dept.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Programmes */}
        <div className="p-4 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">📚 Programmes ({programs?.length || 0})</h2>
          {loadingProg ? (
            <p className="text-gray-500">Chargement...</p>
          ) : (
            <ul className="space-y-2">
              {programs?.map((prog) => (
                <li key={prog.id} className="p-2 bg-gray-50 rounded">
                  <strong className="text-sm px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {prog.level}
                  </strong>{' '}
                  {prog.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Cours */}
        <div className="p-4 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">📖 Cours ({courses?.length || 0})</h2>
          {loadingCourses ? (
            <p className="text-gray-500">Chargement...</p>
          ) : (
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {courses?.slice(0, 10).map((course) => (
                <li key={course.id} className="p-2 bg-gray-50 rounded text-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <strong>{course.code}</strong>
                      <p className="text-gray-600">{course.name}</p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded">
                      {course.course_type}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Salles */}
        <div className="p-4 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">🏫 Salles ({classrooms?.length || 0})</h2>
          {loadingClass ? (
            <p className="text-gray-500">Chargement...</p>
          ) : (
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {classrooms?.map((room) => (
                <li key={room.id} className="p-2 bg-gray-50 rounded text-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <strong>{room.name}</strong>
                      <p className="text-gray-600 text-xs">{room.building}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                        {room.room_type}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        Cap: {room.capacity}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Créneaux horaires */}
      <div className="mt-6 p-4 rounded-lg border">
        <h2 className="text-xl font-semibold mb-4">⏰ Créneaux Horaires ({timeSlots?.length || 0})</h2>
        {loadingSlots ? (
          <p className="text-gray-500">Chargement...</p>
        ) : (
          <div className="grid grid-cols-7 gap-2">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day, idx) => {
              const daySlots = timeSlots?.filter(slot => slot.day_of_week === idx + 1)
              return (
                <div key={idx} className="border rounded p-2">
                  <h3 className="font-semibold text-center mb-2 text-sm">{day}</h3>
                  <div className="space-y-1">
                    {daySlots?.map(slot => (
                      <div key={slot.id} className="text-xs bg-gray-50 p-1 rounded text-center">
                        {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Résumé */}
      <div className="mt-8 p-4 rounded-lg border bg-green-50">
        <h2 className="text-xl font-semibold mb-4 text-green-900">✅ Résumé de l'Installation</h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Départements</p>
            <p className="text-2xl font-bold text-green-600">{departments?.length || 0}</p>
          </div>
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Programmes</p>
            <p className="text-2xl font-bold text-green-600">{programs?.length || 0}</p>
          </div>
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Cours</p>
            <p className="text-2xl font-bold text-green-600">{courses?.length || 0}</p>
          </div>
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Salles</p>
            <p className="text-2xl font-bold text-green-600">{classrooms?.length || 0}</p>
          </div>
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Créneaux</p>
            <p className="text-2xl font-bold text-green-600">{timeSlots?.length || 0}</p>
          </div>
          <div className="bg-white p-3 rounded">
            <p className="text-gray-600">Statut</p>
            <p className="text-2xl font-bold text-green-600">
              {connectionStatus === 'connected' ? '✓' : '✗'}
            </p>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-8 p-4 rounded-lg border bg-blue-50">
        <h2 className="text-xl font-semibold mb-2 text-blue-900">📝 Prochaines Étapes</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
          <li>Vérifiez que toutes les données s'affichent correctement</li>
          <li>Configurez l'authentification Supabase</li>
          <li>Créez votre premier utilisateur admin</li>
          <li>Testez les fonctions PostgreSQL depuis le SQL Editor</li>
          <li>Commencez à développer votre interface utilisateur</li>
        </ol>
      </div>
    </div>
  )
}
