# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Security headers' do
  let(:policy) { "default-src 'none'; frame-ancestors 'none'" }

  it 'sends the CSP on successful responses' do
    get api_v1_me_path, headers: auth_headers_for(create(:user))
    expect(response).to have_http_status(:ok)
    expect(response.headers['Content-Security-Policy']).to eq(policy)
  end

  it 'sends the CSP on authentication failures' do
    get api_v1_me_path, headers: { 'Accept' => 'application/json' }
    expect(response).to have_http_status(:unauthorized)
    expect(response.headers['Content-Security-Policy']).to eq(policy)
  end

  it 'sends the CSP on unknown routes' do
    get '/api/v1/missing', headers: { 'Accept' => 'application/json' }
    expect(response).to have_http_status(:not_found)
    expect(response.headers['Content-Security-Policy']).to eq(policy)
  end
end
