# frozen_string_literal: true

require_relative "helper"

module Reicon
  module Rails
    class Engine < ::Rails::Engine
      initializer "reicon_rails.helpers" do
        ActiveSupport.on_load(:action_view) do
          include Reicon::Rails::Helper
        end
      end
    end
  end
end
