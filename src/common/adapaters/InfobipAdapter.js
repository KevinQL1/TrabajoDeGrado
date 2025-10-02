const axios = require('axios')
const { logger } = require('../../utils/logger')

const buildHeaders = (apikey) => ({
  Accept: 'application/json',
  'Content-Type': 'application/json',
  Authorization: `App ${apikey}`
})

const sendPostToInfobip = async (url, apikey, data) => {
  let result = {}

  await axios
    .post(url, data, {
      headers: buildHeaders(apikey)
    })
    .then((response) => {
      result = response
    })
    .catch((err) => {
      logger.error(err.messages)
      throw new Error(`Error catch in axios: ${err}`)
    })

  return result.data
}

const sendSmsPostToInfobip = async (request, infobipAccount, NOTIFY_URL) => {
  let results = null

  try {
    const clientId = request.clientId

    let data = {
      messages: [
        {
          destinations: [
            {
              to: clientId
            }
          ],
          from: infobipAccount.sender,
          text: request.message,
          transliteration: 'NON_UNICODE',
          notifyUrl: NOTIFY_URL,
          sender: request.sender || infobipAccount.sender
        }
      ]
    }

    if (request.sender) {
      data.messages[0].sender = request.sender
      data.messages[0].from = data.messages[0].sender
    } else {
      data.messages[0].from = infobipAccount.sender
    }

    if (infobipAccount.shortenUrl) {
      data.urlOptions = { shortenUrl: infobipAccount.shortenUrl }
    }

    if (infobipAccount.transliteration) {
      data.messages[0].transliteration = infobipAccount.transliteration
    }

    const URL = `https://${infobipAccount.endpoint}.api.infobip.com/sms/2/text/advanced`
    const response = await sendPostToInfobip(URL, infobipAccount.apikey, data)
    let result = response

    if (request.sender) {
      result.messages[0].sender = request.sender
      result.messages[0].from = result.messages[0].sender
    } else {
      result.messages[0].from = infobipAccount.sender
    }
    results = result
  } catch (err) {
    throw new Error(`Error catch in axios: ${JSON.stringify(err)}`)
  }
  return results
}


module.exports = {
  sendPostToInfobip,
  sendSmsPostToInfobip
}
