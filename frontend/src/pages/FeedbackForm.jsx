import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Star, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react'
import api from '../services/api'

const FeedbackForm = () => {
  const { formId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [isAnonymous, setIsAnonymous] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm()

  useEffect(() => {
    fetchFormData()
  }, [formId])

  const fetchFormData = async () => {
    try {
      console.log('Fetching form:', formId)
      const [formRes, questionsRes] = await Promise.all([
        api.get(`/forms/${formId}`),
        api.get(`/questions/${formId}`)
      ])
      
      console.log('Form data:', formRes.data)
      console.log('Questions data:', questionsRes.data)
      
      setForm(formRes.data.data)
      setQuestions(questionsRes.data.data)
    } catch (error) {
      console.error('Error fetching form data:', error)
      toast.error('Failed to load feedback form')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      console.log('Form data:', data)
      
      const responses = questions.map(question => {
        const response = {
          questionId: question._id,
          answerText: data[`text_${question._id}`] || null,
          answerRating: data[`rating_${question._id}`] || null,
          answerOptions: data[`mcq_${question._id}`] ? [data[`mcq_${question._id}`]] : [],
        }
        
        // Include likert responses as ratings
        if (question.questionType === 'likert' && data[`likert_${question._id}`]) {
          response.answerRating = parseInt(data[`likert_${question._id}`])
        }
        
        return response
      }).filter(response => 
        response.answerText || response.answerRating || response.answerOptions.length > 0
      )

      console.log('Submitting responses:', responses)

      const result = await api.post('/responses', {
        formId,
        responses,
        isAnonymous
      })
      
      console.log('Submission result:', result.data)
      toast.success('Feedback submitted successfully!')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error submitting feedback:', error)
      toast.error('Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  const StarRating = ({ questionId, value, onChange }) => {
    const [hover, setHover] = useState(0)

    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="focus:outline-none"
            title={`Rate ${star} star${star > 1 ? 's' : ''}`}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`h-6 w-6 ${
                star <= (hover || value)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
              title={`Rate ${star} star${star > 1 ? 's' : ''}`}
            />
          </button>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading feedback form...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{form?.title}</h1>
            <p className="text-gray-600 mb-4">
              Course: {form?.course?.courseName} ({form?.course?.courseCode})
            </p>
            {form?.description && (
              <p className="text-gray-700">{form.description}</p>
            )}
            
            {form?.allowAnonymous && (
              <div className="mt-4 flex items-center">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
                  Submit anonymously
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Questions */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {questions.map((question, index) => (
            <motion.div
              key={question._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-md p-6"
            >
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {question.questionText}
                  {question.isRequired && <span className="text-red-500 ml-1">*</span>}
                </h3>
              </div>

              {question.questionType === 'rating' && (
                <div>
                  <StarRating
                    questionId={question._id}
                    value={watch(`rating_${question._id}`) || 0}
                    onChange={(value) => setValue(`rating_${question._id}`, value)}
                  />
                  <input
                    type="hidden"
                    {...register(`rating_${question._id}`, {
                      required: question.isRequired ? 'This field is required' : false
                    })}
                  />
                  {errors[`rating_${question._id}`] && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors[`rating_${question._id}`].message}
                    </p>
                  )}
                </div>
              )}

              {question.questionType === 'text' && (
                <div>
                  <textarea
                    {...register(`text_${question._id}`, {
                      required: question.isRequired ? 'This field is required' : false
                    })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter your feedback..."
                  />
                  {errors[`text_${question._id}`] && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors[`text_${question._id}`].message}
                    </p>
                  )}
                </div>
              )}

              {question.questionType === 'mcq' && (
                <div className="space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <label key={optionIndex} className="flex items-center">
                      <input
                        {...register(`mcq_${question._id}`, {
                          required: question.isRequired ? 'Please select an option' : false
                        })}
                        type="radio"
                        value={option}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <span className="ml-2 text-gray-700">{option}</span>
                    </label>
                  ))}
                  {errors[`mcq_${question._id}`] && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors[`mcq_${question._id}`].message}
                    </p>
                  )}
                </div>
              )}

              {question.questionType === 'likert' && (
                <div className="space-y-2">
                  {['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'].map((option, optionIndex) => (
                    <label key={optionIndex} className="flex items-center">
                      <input
                        {...register(`likert_${question._id}`, {
                          required: question.isRequired ? 'Please select an option' : false
                        })}
                        type="radio"
                        value={optionIndex + 1}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <span className="ml-2 text-gray-700">{option}</span>
                    </label>
                  ))}
                  {errors[`likert_${question._id}`] && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors[`likert_${question._id}`].message}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          ))}

          {/* Submit Button */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {isAnonymous ? (
                  <span className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                    Your response will be submitted anonymously
                  </span>
                ) : (
                  <span>Your response will be linked to your account</span>
                )}
              </div>
              
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit Feedback</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default FeedbackForm