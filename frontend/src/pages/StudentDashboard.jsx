import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FileText, Clock, CheckCircle, Star } from 'lucide-react'
import api from '../services/api'

const StudentDashboard = () => {
  const [forms, setForms] = useState([])
  const [submittedForms, setSubmittedForms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchForms()
    fetchSubmittedForms()
  }, [])

  const fetchForms = async () => {
    try {
      const response = await api.get('/forms')
      setForms(response.data.data)
    } catch (error) {
      console.error('Error fetching forms:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmittedForms = async () => {
    try {
      // Get user's submitted responses
      const response = await api.get('/responses/my-submissions')
      setSubmittedForms(response.data.data || [])
    } catch (error) {
      console.error('Error fetching submitted forms:', error)
      setSubmittedForms([])
    }
  }

  const isFormSubmitted = (formId) => {
    return submittedForms.some(submission => submission.form === formId)
  }

  const getCompletedCount = () => {
    return forms.filter(form => isFormSubmitted(form._id)).length
  }

  const getPendingCount = () => {
    return forms.filter(form => form.isActive && !isFormSubmitted(form._id)).length
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600 mt-2">Submit feedback for your courses</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Available Forms</p>
                <p className="text-2xl font-bold text-gray-900">{forms.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getPendingCount()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{getCompletedCount()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Available Forms */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Available Feedback Forms</h2>
          </div>
          
          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading forms...</p>
              </div>
            ) : forms.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No feedback forms available at the moment.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {forms.map((form) => (
                  <motion.div
                    key={form._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">{form.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Course: {form.course?.courseName} ({form.course?.courseCode})
                        </p>
                        {form.description && (
                          <p className="text-sm text-gray-500 mt-2">{form.description}</p>
                        )}
                        <div className="flex items-center mt-2 space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            form.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {form.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {form.allowAnonymous && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Anonymous Allowed
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        {isFormSubmitted(form._id) ? (
                          <button
                            disabled
                            className="bg-green-100 text-green-800 px-4 py-2 rounded-lg cursor-not-allowed"
                          >
                            ✓ Submitted
                          </button>
                        ) : form.isActive ? (
                          <Link
                            to={`/feedback/${form._id}`}
                            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                          >
                            Submit Feedback
                          </Link>
                        ) : (
                          <button
                            disabled
                            className="bg-gray-300 text-gray-500 px-4 py-2 rounded-lg cursor-not-allowed"
                          >
                            Inactive
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default StudentDashboard