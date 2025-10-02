const serverError =
(error) =>
(path = '/') => ({
  statusCode: 500,
  body: JSON.stringify({
    type: 'urn:problem:server-error',
    title: 'Server Error',
    detail: `The following error has occurred: ${error.message}. Please contact the administrator`,
    status: 500,
    instance: path
  }),
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  }
})

const ok = (body) => ({
  statusCode: 200,
  body: JSON.stringify(body),
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  }
})

const badRequest =
  (error) =>
  (path = '/') => ({
    statusCode: 400,
    body: JSON.stringify({
      type: 'urn:problem:bad-request',
      title: 'Bad Request',
      detail: error.message,
      status: 400,
      instance: path
    }),
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    }
  })

const notFound =
  (error) =>
  (path = '/') => ({
    statusCode: 404,
    body: JSON.stringify({
      type: 'urn:problem:not-found',
      title: 'Not Found',
      detail: error.message,
      status: 404,
      instance: path
    }),
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    }
  })

module.exports = {
  serverError,
  ok,
  badRequest,
  notFound
}
