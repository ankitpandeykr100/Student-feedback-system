import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Users, BookOpen, FileText, BarChart3, Plus, Edit, Trash2 } from 'lucide-react'
import api from '../services/api'

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    forms: 0,
    responses: 0
  })
  const [forms, setForms] = useState([])
  const [responses, setResponses] = useState([])
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showUserModal, setShowUserModal] = useState(false)
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [showFormModal, setShowFormModal] = useState(false)
  const [teachers, setTeachers] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const createUser = async (userData) => {
    try {
      console.log('Creating user:', userData)
      const response = await api.post('/users', userData)
      console.log('User created:', response.data)
      toast.success('User created successfully!')
      fetchData()
      setShowUserModal(false)
    } catch (error) {
      console.error('Full error:', error)
      console.error('Error response:', error.response)
      console.error('Error data:', error.response?.data)
      const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Failed to create user'
      toast.error(errorMsg)
    }
  }

  const createCourse = async (courseData) => {
    try {
      console.log('Creating course:', courseData)
      
      // Validate required fields
      if (!courseData.teacher) {
        toast.error('Please select a teacher')
        return
      }
      
      const response = await api.post('/courses', courseData)
      console.log('Course created:', response.data)
      toast.success('Course created successfully!')
      fetchData()
      setShowCourseModal(false)
    } catch (error) {
      console.error('Full error:', error)
      console.error('Error response:', error.response)
      const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Failed to create course'
      toast.error(errorMsg)
    }
  }

  const createForm = async (formData) => {
    try {
      console.log('Creating form:', formData)
      await api.post('/forms', formData)
      toast.success('Form created successfully!')
      fetchData()
      setShowFormModal(false)
    } catch (error) {
      console.error('Error creating form:', error)
      toast.error(error.response?.data?.message || 'Failed to create form')
    }
  }

  const fetchResponses = async (formsList = forms) => {
    try {
      console.log('Fetching responses for forms:', formsList)
      const formResponses = {}
      
      for (const form of formsList) {
        try {
          console.log(`Fetching responses for form: ${form._id}`)
          const responseRes = await api.get(`/responses/form/${form._id}`)
          console.log(`Response data for ${form._id}:`, responseRes.data)
          formResponses[form._id] = responseRes.data.data
        } catch (error) {
          console.error(`Error fetching responses for form ${form._id}:`, error)
          formResponses[form._id] = { 
            submissions: [], 
            statistics: { totalResponses: 0, avgRating: 0, completionRate: 0 } 
          }
        }
      }
      
      console.log('All form responses:', formResponses)
      setResponses(formResponses)
    } catch (error) {
      console.error('Error fetching responses:', error)
    }
  }

  const fetchData = async () => {
    try {
      const [usersRes, coursesRes, formsRes, responsesRes] = await Promise.all([
        api.get('/users'),
        api.get('/courses'),
        api.get('/forms'),
        api.get('/responses/count')
      ])
      
      setUsers(usersRes.data.data)
      setCourses(coursesRes.data.data)
      setForms(formsRes.data.data)
      setTeachers(usersRes.data.data.filter(user => user.role === 'teacher'))
      
      setStats({
        users: usersRes.data.data.length,
        courses: coursesRes.data.data.length,
        forms: formsRes.data.data.length,
        responses: responsesRes.data.data.count
      })
      
      // Fetch responses after forms are loaded
      if (formsRes.data.data.length > 0) {
        fetchResponses(formsRes.data.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const TabButton = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        activeTab === id
          ? 'bg-primary-600 text-white'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage users, courses, and system settings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900">{stats.courses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Feedback Forms</p>
                <p className="text-2xl font-bold text-gray-900">{stats.forms}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Responses</p>
                <p className="text-2xl font-bold text-gray-900">{stats.responses}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-6">
          <TabButton id="overview" label="Overview" icon={BarChart3} />
          <TabButton id="users" label="Users" icon={Users} />
          <TabButton id="courses" label="Courses" icon={BookOpen} />
          <TabButton id="forms" label="Forms" icon={FileText} />
          <TabButton id="responses" label="Responses" icon={Users} />
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-md">
          {activeTab === 'overview' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">System Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-md font-medium text-gray-700 mb-2">System Status</h3>
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600">• {stats.users} users registered</div>
                    <div className="text-sm text-gray-600">• {stats.courses} courses created</div>
                    <div className="text-sm text-gray-600">• {stats.forms} feedback forms available</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-md font-medium text-gray-700 mb-2">Quick Actions</h3>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setActiveTab('courses')}
                      className="w-full text-left bg-primary-50 text-primary-700 px-3 py-2 rounded-lg hover:bg-primary-100 transition-colors"
                    >
                      Create New Course
                    </button>
                    <button 
                      onClick={() => setActiveTab('users')}
                      className="w-full text-left bg-green-50 text-green-700 px-3 py-2 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      Add New User
                    </button>
                    <button 
                      onClick={() => setActiveTab('forms')}
                      className="w-full text-left bg-yellow-50 text-yellow-700 px-3 py-2 rounded-lg hover:bg-yellow-100 transition-colors"
                    >
                      Create Feedback Form
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
                <button 
                  onClick={() => setShowUserModal(true)}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add User</span>
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {user.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.role === 'admin' ? 'bg-red-100 text-red-800' :
                            user.role === 'teacher' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-primary-600 hover:text-primary-900">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button className="text-red-600 hover:text-red-900">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Course Management</h2>
                <button 
                  onClick={() => setShowCourseModal(true)}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Course</span>
                </button>
              </div>
              
              <div className="grid gap-4">
                {courses.map((course) => (
                  <div key={course._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {course.courseName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Code: {course.courseCode} | Semester: {course.semester}
                        </p>
                        <p className="text-sm text-gray-500">
                          Teacher: {course.teacher?.name}
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button className="text-primary-600 hover:text-primary-900">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'forms' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Feedback Forms</h2>
                <button 
                  onClick={() => setShowFormModal(true)}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Form</span>
                </button>
              </div>
              
              {forms.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No feedback forms created yet.</p>
                  <button className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
                    Create Your First Form
                  </button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {forms.map((form) => (
                    <div key={form._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            {form.title}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Course: {form.course?.courseName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {form.description}
                          </p>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button className="text-primary-600 hover:text-primary-900">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'responses' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Submitted Feedback</h2>
              
              {forms.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No feedback forms available.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {forms.map((form) => (
                    <div key={form._id} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {form.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Course: {form.course?.courseName} ({form.course?.courseCode})
                      </p>
                      
                      <div className="bg-gray-50 p-4 rounded">
                        <p className="text-sm text-gray-600 mb-2">Feedback Summary:</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">
                              {responses[form._id]?.statistics?.totalResponses || 0}
                            </div>
                            <div className="text-sm text-gray-500">Total Responses</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">
                              {responses[form._id]?.statistics?.avgRating || 0.0}
                            </div>
                            <div className="text-sm text-gray-500">Avg Rating</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">
                              {responses[form._id]?.statistics?.completionRate || 0}%
                            </div>
                            <div className="text-sm text-gray-500">Completion Rate</div>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <button 
                            onClick={() => {
                              const formResponses = responses[form._id]?.submissions || []
                              if (formResponses.length > 0) {
                                alert(`Detailed responses:\n\n${formResponses.map((sub, i) => 
                                  `Submission ${i+1}:\nStudent: ${sub.isAnonymous ? 'Anonymous' : sub.student?.name}\nResponses: ${sub.responses.length} answers`
                                ).join('\n\n')}`)
                              } else {
                                alert('No responses submitted yet for this form.')
                              }
                            }}
                            className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
                          >
                            View Detailed Responses
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-800 mb-2">📊 How to View Detailed Feedback:</h4>
                    <ol className="text-sm text-yellow-700 space-y-1">
                      <li>1. Students submit feedback through the feedback forms</li>
                      <li>2. Responses are stored in the database</li>
                      <li>3. Click "View Detailed Responses" to see individual submissions</li>
                      <li>4. Export data for further analysis</li>
                    </ol>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Modal */}
        {showUserModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Add New User</h3>
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.target)
                createUser({
                  name: formData.get('name'),
                  email: formData.get('email'),
                  password: formData.get('password'),
                  role: formData.get('role')
                })
              }}>
                <div className="space-y-4">
                  <input name="name" placeholder="Full Name" className="w-full p-2 border rounded" required />
                  <input name="email" type="email" placeholder="Email" className="w-full p-2 border rounded" required />
                  <input name="password" type="password" placeholder="Password" className="w-full p-2 border rounded" required />
                  <select name="role" className="w-full p-2 border rounded" required>
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button type="button" onClick={() => setShowUserModal(false)} className="px-4 py-2 text-gray-600 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded">Create User</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Course Modal */}
        {showCourseModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Add New Course</h3>
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.target)
                createCourse({
                  courseName: formData.get('courseName'),
                  courseCode: formData.get('courseCode'),
                  teacher: formData.get('teacher'),
                  semester: formData.get('semester'),
                  description: formData.get('description')
                })
              }}>
                <div className="space-y-4">
                  <input name="courseName" placeholder="Course Name" className="w-full p-2 border rounded" required />
                  <input name="courseCode" placeholder="Course Code" className="w-full p-2 border rounded" required />
                  <select name="teacher" className="w-full p-2 border rounded" required>
                    <option value="">Select Teacher</option>
                    {teachers.length === 0 ? (
                      <option disabled>No teachers available - Create teacher users first</option>
                    ) : (
                      teachers.map(teacher => (
                        <option key={teacher._id} value={teacher._id}>{teacher.name}</option>
                      ))
                    )}
                  </select>
                  <input name="semester" placeholder="Semester" className="w-full p-2 border rounded" required />
                  <textarea name="description" placeholder="Description" className="w-full p-2 border rounded" rows="3"></textarea>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button type="button" onClick={() => setShowCourseModal(false)} className="px-4 py-2 text-gray-600 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded">Create Course</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Form Modal */}
        {showFormModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Create Feedback Form</h3>
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.target)
                createForm({
                  title: formData.get('title'),
                  course: formData.get('course'),
                  description: formData.get('description'),
                  allowAnonymous: formData.get('allowAnonymous') === 'on'
                })
              }}>
                <div className="space-y-4">
                  <input name="title" placeholder="Form Title" className="w-full p-2 border rounded" required />
                  <select name="course" className="w-full p-2 border rounded" required>
                    <option value="">Select Course</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>{course.courseName}</option>
                    ))}
                  </select>
                  <textarea name="description" placeholder="Description" className="w-full p-2 border rounded" rows="3"></textarea>
                  <label className="flex items-center">
                    <input name="allowAnonymous" type="checkbox" className="mr-2" />
                    Allow Anonymous Feedback
                  </label>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button type="button" onClick={() => setShowFormModal(false)} className="px-4 py-2 text-gray-600 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded">Create Form</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default AdminDashboard